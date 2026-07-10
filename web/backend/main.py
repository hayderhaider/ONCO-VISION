import base64
import io
import os
from pathlib import Path
from typing import Optional, List, Dict, Any

import numpy as np
import cv2
import traceback

from src.core_logic import build_5channel_tensor_from_bytes
from src.classifier_logic_CNN_multi_model import OncoVisionEngine, format_results
from fastapi import FastAPI, File, Form, UploadFile, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware

try:
    from dotenv import load_dotenv
except ImportError:
    load_dotenv = None


def load_local_env() -> None:
    env_path = Path(__file__).resolve().parent / ".env"
    if load_dotenv and env_path.exists():
        load_dotenv(dotenv_path=env_path, override=False)
        print(f"Loaded backend env from {env_path}")
    elif env_path.exists():
        print(f"Found backend .env at {env_path} but python-dotenv is not installed.")
    else:
        print("No backend .env file found; using existing environment variables.")


def ensure_default_weights() -> None:
    if os.getenv("ONCO_YOLO_WEIGHTS"):
        return

    default_weights = Path(r"D:\anything\apps\BreastCancerDetection\runs_onco_v2\ONCO_VISION_V2_BALANCED_300\weights\best.pt")
    if default_weights.exists():
        os.environ["ONCO_YOLO_WEIGHTS"] = str(default_weights)
        print(f"Default ONCO_YOLO_WEIGHTS set to {default_weights}")
    else:
        print("ONCO_YOLO_WEIGHTS not set and default weight file was not found.")

app = FastAPI(title="OncoVision Minimal API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Engine instance — will be lazily loaded on startup
engine: Optional[OncoVisionEngine] = None


def apply_advanced_pipeline_placeholder(img: np.ndarray, target_size=(640, 640)) -> np.ndarray:
    """Lightweight placeholder for the Laws texture + CLAHE pipeline.

    This intentionally avoids heavy dependencies and returns a normalized
    grayscale image resized to `target_size`.
    """
    if img is None:
        return np.zeros(target_size, dtype=np.uint8)

    # Convert to grayscale if needed
    if len(img.shape) == 3:
        img = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # Apply a mild CLAHE-like stretch (simple histogram equalization)
    processed = cv2.equalizeHist(img.astype(np.uint8))

    # Resize to target size
    processed = cv2.resize(processed, target_size, interpolation=cv2.INTER_AREA)
    return processed


def ensemble_predict_placeholder(processed_img: np.ndarray) -> Dict[str, Dict[str, Any]]:
    """Return a deterministic placeholder ensemble result."""
    # Simple heuristic: use mean intensity as a faux score
    score = float(np.clip(processed_img.mean() / 255.0, 0.0, 1.0))
    label = "MALIGNANT" if score > 0.5 else "BENIGN"
    return {"Ensemble_Final": {"score": round(score, 4), "label": label}}


def yolo_predict_placeholder(img: np.ndarray) -> List[Dict[str, Any]]:
    """Return an empty detections list as a placeholder for segmentation results."""
    return []


@app.on_event("startup")
async def startup_event():
    # Load environment variables before model initialization.
    load_local_env()
    ensure_default_weights()

    print(f"ONCO_YOLO_WEIGHTS={os.getenv('ONCO_YOLO_WEIGHTS')}" )
    global engine
    engine = OncoVisionEngine()
    try:
        engine.load()
        print("OncoVisionEngine loaded (models may be partially available)")
    except Exception as e:
        print("OncoVisionEngine failed to fully load:", e)
        traceback.print_exc()


@app.post("/process-epnsq")
async def process_epnsq(
    patient_id: Optional[str] = Query(None),
    file: UploadFile = File(...),
    model: Optional[str] = Form(None),
):
    """Accepts an uploaded image (or DICOM bytes) and returns analysis.

    - `patient_id` is optional and echoed back.
    - `model` is optional and accepted from the frontend form.
    - Expects a single multipart `file` field.
    """
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Empty upload")

    # Try to decode common image types into OpenCV image
    nparr = np.frombuffer(content, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if img is None:
        # If decoding failed, try to handle DICOM minimally via pydicom if installed
        try:
            import pydicom

            ds = pydicom.dcmread(io.BytesIO(content))
            pixel_array = ds.pixel_array
            # Normalize to 8-bit BGR-like image
            if pixel_array.ndim == 2:
                img = cv2.cvtColor((pixel_array / pixel_array.max() * 255).astype(np.uint8), cv2.COLOR_GRAY2BGR)
            else:
                img = (pixel_array / pixel_array.max() * 255).astype(np.uint8)
        except Exception:
            raise HTTPException(status_code=400, detail="Unable to decode image or DICOM payload")

    # Build 5-channel tensor using the core logic
    try:
        tensor5 = build_5channel_tensor_from_bytes(content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to build 5-channel tensor: {e}")

    # Run ensemble / unet / yolo using the engine
    try:
        if engine is None:
            raise RuntimeError("Inference engine not initialized")

        if model:
            print(f"Processing request with model={model}")

        ensemble_results = engine.predict_ensemble(tensor5)

        # Try U-Net segmentation if available
        try:
            unet_mask = engine.predict_unet(tensor5) if engine.unet is not None else None
        except Exception:
            unet_mask = None

        # YOLO runs on raw image for instance segmentation
        try:
            yolo_detections = engine.predict_yolo(img)
        except Exception:
            yolo_detections = []
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference failure: {e}")

    # Overlay YOLO detections on a copy of the original image if available
    output_img = img.copy()
    mask_overlay = np.zeros_like(output_img)
    try:
        for i, det in enumerate(yolo_detections):
            poly = det.get("polygon")
            cls = det.get("label")
            color = (0, 0, 255) if cls == 1 or cls == "1" else (255, 0, 0)
            if poly and isinstance(poly, list):
                try:
                    poly_np = np.array(poly, dtype=np.int32)
                    if poly_np.ndim == 2 and poly_np.shape[1] == 2:
                        cv2.fillPoly(mask_overlay, [poly_np], color)
                        cv2.polylines(output_img, [poly_np], True, color, 2)
                except Exception:
                    continue
    except Exception:
        pass

    # Blend overlay with 60% opacity on detected mask regions
    try:
        mask_indices = np.any(mask_overlay > 0, axis=-1)
        output_img[mask_indices] = cv2.addWeighted(img, 0.4, mask_overlay, 0.6, 0)[mask_indices]
    except Exception:
        output_img = img

    _, buffer = cv2.imencode('.jpg', output_img, [int(cv2.IMWRITE_JPEG_QUALITY), 85])
    image_b64 = f"data:image/jpeg;base64,{base64.b64encode(buffer).decode()}"

    return format_results(patient_id, ensemble_results, yolo_detections) | {"image_b64": image_b64}


if __name__ == "__main__":
    load_local_env()
    ensure_default_weights()
    import uvicorn

    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
