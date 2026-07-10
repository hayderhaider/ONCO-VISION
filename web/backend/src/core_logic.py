"""Core ONCO-VISION image processing pipeline.

This module exposes utilities to decode an uploaded image or DICOM byte
stream and produce a 5-channel tensor with channels: [raw_gray, CLAHE,
Laws_edge, Laws_spot, Laws_ripple]. The output is a float32 NumPy array
with shape (H, W, 5) and values in the range [0.0, 1.0].

The implementation favors OpenCV vectorized filters (`filter2D` and
`boxFilter`) for speed and low Python-layer overhead.
"""
from __future__ import annotations

import io
from typing import Tuple, Dict

import numpy as np
import cv2


def read_image_from_bytes(data: bytes) -> np.ndarray:
    """Decode bytes into a BGR OpenCV image.

    - Tries standard image decoding first (JPEG/PNG). If that fails,
      attempts to parse DICOM via `pydicom` (if available).
    - Returns a BGR uint8 image or raises ValueError on failure.
    """
    arr = np.frombuffer(data, np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_UNCHANGED)
    if img is not None:
        # Ensure 3-channel BGR (convert grayscale to BGR)
        if img.ndim == 2:
            img = cv2.cvtColor(img, cv2.COLOR_GRAY2BGR)
        return img

    # Fallback: try pydicom
    try:
        import pydicom

        ds = pydicom.dcmread(io.BytesIO(data))
        pixel_array = ds.pixel_array
        if pixel_array is None:
            raise ValueError("DICOM has no pixel data")

        # Normalize pixel data to 0-255 uint8
        px = pixel_array.astype(np.float32)
        if px.max() > 0:
            px = (px - px.min()) / (px.max() - px.min())
        else:
            px = px * 0.0
        px = (px * 255.0).astype(np.uint8)

        if px.ndim == 2:
            img = cv2.cvtColor(px, cv2.COLOR_GRAY2BGR)
        elif px.ndim == 3 and px.shape[2] == 3:
            img = px
        else:
            # If more channels (e.g., multi-frame), take first slice
            img = px[..., 0]
            img = cv2.cvtColor(img, cv2.COLOR_GRAY2BGR)

        return img
    except Exception as e:
        raise ValueError(f"Unable to decode image or DICOM: {e}")


def get_laws_kernels() -> Dict[str, np.ndarray]:
    """Return a small set of Laws' kernels (3 combined kernels).

    We use L5 (level), E5 (edge), S5 (spot), R5 (ripple) basis vectors and
    return three composite 2D kernels chosen to capture complementary
    texture responses.
    """
    L5 = np.array([1, 4, 6, 4, 1], dtype=np.float32)
    E5 = np.array([-1, -2, 0, 2, 1], dtype=np.float32)
    S5 = np.array([-1, 0, 2, 0, -1], dtype=np.float32)
    R5 = np.array([1, -4, 6, -4, 1], dtype=np.float32)

    # Compose 2D kernels via outer product
    kernels = {
        "edge": np.outer(E5, L5),   # E5 x L5
        "spot": np.outer(S5, L5),   # S5 x L5
        "ripple": np.outer(R5, R5), # R5 x R5
    }

    # Normalize kernels to zero-mean to be robust to low-frequency bias
    for k, mat in kernels.items():
        kernels[k] = mat - np.mean(mat)

    return kernels


def _energy_map(img_float: np.ndarray, kernel: np.ndarray, blur_size: Tuple[int, int] = (15, 15)) -> np.ndarray:
    """Compute local texture energy map for a single kernel.

    Steps:
    1. Filter with `kernel` (cv2.filter2D)
    2. Take absolute value
    3. Smooth with a box filter (`cv2.boxFilter`) to compute local energy
    4. Return float32 array
    """
    filtered = cv2.filter2D(img_float, ddepth=-1, kernel=kernel)
    energy = np.abs(filtered)
    # boxFilter with normalize=True computes local average energy
    energy = cv2.boxFilter(energy, ddepth=-1, ksize=blur_size, normalize=True)
    return energy


def build_5channel_tensor_from_bytes(data: bytes, target_size: Tuple[int, int] = (640, 640)) -> np.ndarray:
    """Decode input bytes and produce a 5-channel tensor.

    Returns
    -------
    tensor : np.ndarray
        Float32 array with shape (H, W, 5) and values in [0.0, 1.0].
    """
    img_bgr = read_image_from_bytes(data)

    # Convert to grayscale and resize early for efficiency
    gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
    resized = cv2.resize(gray, target_size, interpolation=cv2.INTER_AREA)

    # Channel 0: raw normalized grayscale
    raw = resized.astype(np.float32) / 255.0

    # Channel 1: CLAHE enhanced
    clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
    clahe_img = clahe.apply(resized)
    clahe_f = clahe_img.astype(np.float32) / 255.0

    # Prepare float image for filtering (use float32)
    img_float = resized.astype(np.float32)

    # Compute Laws texture maps
    kernels = get_laws_kernels()
    maps = []
    for name in ("edge", "spot", "ripple"):
        energy = _energy_map(img_float, kernels[name])
        # Normalize each map to 0..1 independently for stability
        mn, mx = float(np.min(energy)), float(np.max(energy))
        if mx > mn:
            norm = (energy - mn) / (mx - mn)
        else:
            norm = energy * 0.0
        maps.append(norm.astype(np.float32))

    # Stack channels: [raw, clahe, map_edge, map_spot, map_ripple]
    tensor = np.stack([raw, clahe_f, maps[0], maps[1], maps[2]], axis=-1)

    # Clip to [0,1] just in case and return
    np.clip(tensor, 0.0, 1.0, out=tensor)
    return tensor


if __name__ == "__main__":
    # Quick self-check: load a sample file if present and print tensor shape
    import sys

    if len(sys.argv) > 1:
        path = sys.argv[1]
        with open(path, "rb") as f:
            data = f.read()
        t = build_5channel_tensor_from_bytes(data)
        print("tensor shape:", t.shape, "dtype:", t.dtype, "min/max:", t.min(), t.max())
    else:
        print("Usage: python core_logic.py /path/to/image.jpg")
