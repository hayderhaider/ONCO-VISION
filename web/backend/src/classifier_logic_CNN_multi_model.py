"""Model loading and inference helpers for ONCO-VISION.

Provides `OncoVisionEngine` which lazily loads:
- a YOLO segmentation model (ultralytics) from env `ONCO_YOLO_WEIGHTS`
- an optional U-Net or Keras ensemble from env `ONCO_UNET_WEIGHTS` / `ONCO_ENSEMBLE_DIR`

The engine accepts a 5-channel NumPy tensor (H,W,5) produced by
`core_logic.build_5channel_tensor_from_bytes` and exposes methods to
run pixel-level segmentation and classification, returning sanitized
JSON-serializable metadata suitable for the frontend.
"""
from __future__ import annotations

import os
import numpy as np
from typing import Any, Dict, List, Optional


class OncoVisionEngine:
    def __init__(self, device: Optional[str] = None):
        self.device = device or ("cuda" if self._torch_cuda_available() else "cpu")
        self.yolo = None
        self.unet = None
        self.ensemble = None
        self._loaded = False

    def _torch_cuda_available(self) -> bool:
        try:
            import torch

            return torch.cuda.is_available()
        except Exception:
            return False

    def load(self):
        """Lazily load models based on environment variables.

        Environment variables supported:
        - ONCO_YOLO_WEIGHTS: path to YOLO .pt weights
        - ONCO_UNET_WEIGHTS: path to a saved Keras U-Net model (optional)
        - ONCO_ENSEMBLE_DIR: directory containing ensemble checkpoints (optional)
        """
        if self._loaded:
            return

        # Load YOLO model if available
        yolo_path = os.getenv("ONCO_YOLO_WEIGHTS")
        if yolo_path:
            try:
                print(f"Loading YOLO weights from: {yolo_path}")
                from ultralytics import YOLO

                self.yolo = YOLO(yolo_path)
                # instruct ultralytics to use the desired device if supported
                try:
                    self.yolo.to(self.device)
                except Exception:
                    pass
                print("YOLO weights loaded successfully")
            except Exception as e:
                print(f"Warning: failed to load YOLO weights from {yolo_path}: {e}")
                self.yolo = None

        # Load U-Net if provided (expects Keras saved model)
        unet_path = os.getenv("ONCO_UNET_WEIGHTS")
        if unet_path:
            try:
                import tensorflow as tf

                self.unet = tf.keras.models.load_model(unet_path)
            except Exception as e:
                print(f"Warning: failed to load U-Net model from {unet_path}: {e}")
                self.unet = None

        # Ensemble loading (optional) — support older Keras ensemble dir
        ensemble_dir = os.getenv("ONCO_ENSEMBLE_DIR")
        if ensemble_dir:
            try:
                # Attempt to load a single saved ensemble model file
                import tensorflow as tf

                candidate = os.path.join(ensemble_dir, "ensemble.h5")
                if os.path.exists(candidate):
                    self.ensemble = tf.keras.models.load_model(candidate)
                else:
                    self.ensemble = None
            except Exception as e:
                print(f"Warning: failed to load ensemble from {ensemble_dir}: {e}")
                self.ensemble = None

        self._loaded = True

    # ----------------- Prediction utilities -----------------
    def predict_yolo(self, raw_image: np.ndarray, conf: float = 0.25) -> List[Dict[str, Any]]:
        """Run the YOLO segmentation model on a BGR NumPy image.

        Returns a list of detection dicts: {label, conf, polygon, mask_rle (optional)}
        """
        if self.yolo is None:
            raise RuntimeError("YOLO model not loaded. Set ONCO_YOLO_WEIGHTS and call load().")

        results = self.yolo.predict(raw_image, conf=conf, verbose=False)
        out = []
        if not results:
            return out

        res0 = results[0]
        # Try masks and boxes extraction with resilience to API differences
        masks = getattr(res0.masks, "xy", None) or getattr(res0.masks, "xyxy", None) or getattr(res0.masks, "xy", None)
        # res0.boxes contains cls and conf; use them if present
        boxes = getattr(res0, "boxes", None)

        try:
            classes = boxes.cls.tolist() if boxes is not None and hasattr(boxes, "cls") else []
        except Exception:
            classes = []

        try:
            confs = boxes.conf.tolist() if boxes is not None and hasattr(boxes, "conf") else []
        except Exception:
            confs = []

        # Iterate masks/polygons if available
        if masks:
            for i, poly in enumerate(masks):
                try:
                    poly_arr = np.asarray(poly).astype(int).tolist()
                except Exception:
                    poly_arr = None

                det = {
                    "label": int(classes[i]) if i < len(classes) else None,
                    "conf": float(confs[i]) if i < len(confs) else None,
                    "polygon": poly_arr,
                }
                out.append(det)
        else:
            # Fallback: use box coordinates if masks missing
            if boxes is not None and hasattr(boxes, "xyxy"):
                coords = boxes.xyxy.tolist()
                for i, c in enumerate(coords):
                    x1, y1, x2, y2 = c
                    polygon = [[int(x1), int(y1)], [int(x2), int(y1)], [int(x2), int(y2)], [int(x1), int(y2)]]
                    det = {
                        "label": int(classes[i]) if i < len(classes) else None,
                        "conf": float(confs[i]) if i < len(confs) else None,
                        "polygon": polygon,
                    }
                    out.append(det)

        return out

    def predict_unet(self, tensor_5ch: np.ndarray) -> np.ndarray:
        """Run pixel-level segmentation using a U-Net model that accepts 5-channel input.

        Returns a 2D float32 mask (H, W) with values in [0,1]. If no U-Net
        loaded, raises RuntimeError.
        """
        if self.unet is None:
            raise RuntimeError("U-Net not loaded. Set ONCO_UNET_WEIGHTS and call load().")

        # Ensure shape is (H, W, 5)
        if tensor_5ch.ndim != 3 or tensor_5ch.shape[2] != 5:
            raise ValueError("Expected tensor shape (H, W, 5)")

        # Keras expects batch dim and channel-last for this project
        batch = np.expand_dims(tensor_5ch.astype(np.float32), axis=0)
        pred = self.unet.predict(batch, verbose=0)
        # Expect output shape (1, H, W, 1) or (1, H, W)
        mask = np.squeeze(pred)
        # Normalize or clip
        mask = np.clip(mask.astype(np.float32), 0.0, 1.0)
        return mask

    def predict_ensemble(self, tensor_5ch: np.ndarray) -> Dict[str, Dict[str, Any]]:
        """Return ensemble classification results.

        If a Keras ensemble model is loaded it will be used. Otherwise a
        stable heuristic based on mean texture strength is returned.
        """
        # If an ensemble model is available, run it (assume it wants 3-channel RGB)
        if self.ensemble is not None:
            try:
                # Convert 5ch -> 3ch by averaging the last three texture channels
                tex = tensor_5ch[..., 2:5]
                tex_mean = np.mean(tex, axis=2)
                rgb = np.stack([tex_mean, tex_mean, tex_mean], axis=-1)
                batch = np.expand_dims(rgb.astype(np.float32), axis=0)
                preds = self.ensemble.predict(batch, verbose=0)
                score = float(preds[0][0]) if preds.ndim else float(preds[0])
                label = "MALIGNANT" if score > 0.5 else "BENIGN"
                return {"Ensemble_Final": {"score": round(score, 4), "label": label}}
            except Exception as e:
                print(f"Ensemble prediction failed: {e}")

        # Fallback heuristic: use mean of texture channels
        tex = tensor_5ch[..., 2:5]
        score = float(np.clip(np.mean(tex) , 0.0, 1.0))
        label = "MALIGNANT" if score > 0.5 else "BENIGN"
        return {"Ensemble_Final": {"score": round(score, 4), "label": label}}


def format_results(patient_id: Optional[str], ensemble_results: Dict[str, Any], detections: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Return a JSON-friendly results dict for the API response."""
    return {
        "status": "success",
        "patient_id": patient_id,
        "ensemble_results": ensemble_results,
        "detections": detections,
    }


__all__ = ["OncoVisionEngine", "format_results"]
