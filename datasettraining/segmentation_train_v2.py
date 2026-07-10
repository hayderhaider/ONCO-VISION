from pathlib import Path
import torch
from ultralytics import YOLO


# ============================================================
# M4000 HARDWARE PROFILE
#   GPU  : NVIDIA Quadro M4000
#   VRAM : 8 GB   (Maxwell SM 5.2)
#   CUDA : single device = 0
#
#   VRAM budget at imgsz=1024 (approximate):
#     yolo11x-seg  ~14 GB  → OOM on 8 GB  ✗
#     yolo11l-seg  ~10 GB  → OOM on 8 GB  ✗
#     yolo11m-seg  ~7  GB  → fits, batch=2 ✓ (recommended)
#     yolo11s-seg  ~5  GB  → fits, batch=4 ✓ (faster training)
# ============================================================

def main():

    # ── Paths ────────────────────────────────────────────────────
    DATA_YAML = Path(
        r"C:\Users\student2\BreastCancerDetection\datasets"
        r"\datasets\ONCO_VISION_TEXTURED_V2\onco_texture_v2.yaml"
    )
    PROJECT = Path(
        r"C:\Users\student2\BreastCancerDetection\runs_onco_v3"
    )

    assert DATA_YAML.exists(), f"YAML not found: {DATA_YAML}"

    # ── GPU diagnostics ──────────────────────────────────────────
    print("=" * 56)
    if torch.cuda.is_available():
        props = torch.cuda.get_device_properties(0)
        vram_gb = props.total_memory / 1e9
        print(f"  GPU  : {props.name}")
        print(f"  VRAM : {vram_gb:.1f} GB")
        print(f"  SM   : {props.major}.{props.minor}")
        DEVICE = 0
    else:
        print("  No GPU found — using CPU (training will be slow)")
        DEVICE = "cpu"
    print("=" * 56)

    # ── Model selection for 8 GB VRAM ───────────────────────────
    # yolo11m-seg : best accuracy that fits on 8 GB at imgsz=1024
    # Change to yolo11s-seg if you get CUDA OOM errors
    MODEL_WEIGHTS = "yolo11m-seg.pt"
    BATCH         = 2       # safe for 8 GB + imgsz=1024
    WORKERS       = 0       # Windows: always 0 (avoids multiprocessing crash)

    # ── Class imbalance weight ───────────────────────────────────
    # ONCO-V2 TRAIN:  Benign=3485  Malignant=1375  → ratio=2.53
    # Add margin to force learning on hard malignant samples
    CLS_PW = 3.5

    # ── Load model ───────────────────────────────────────────────
    model = YOLO(MODEL_WEIGHTS)
    print(f"\n✅ Model    : {MODEL_WEIGHTS}")
    print(f"   Device  : {DEVICE}")
    print(f"   Batch   : {BATCH}")
    print(f"   cls_pw  : {CLS_PW}")
    print(f"   YAML    : {DATA_YAML}\n")

    # ── Training ─────────────────────────────────────────────────
    model.train(
        data     = str(DATA_YAML),
        task     = "segment",       # segment, not detect

        # ── Scale ────────────────────────────────────────────
        epochs      = 300,
        imgsz       = 1024,
        batch       = BATCH,
        device      = DEVICE,

        # ── Optimizer ────────────────────────────────────────
        optimizer       = "AdamW",
        lr0             = 0.0005,
        lrf             = 0.01,
        momentum        = 0.937,
        weight_decay    = 0.0005,
        warmup_epochs   = 3.0,
        warmup_momentum = 0.8,
        warmup_bias_lr  = 0.1,

        # ── Loss weights (imbalance correction) ──────────────
        box      = 7.5,
        cls      = 2.0,
        cls_pw   = CLS_PW,    # ← corrected from 3.0 → 3.5
        dfl      = 1.5,
        fl_gamma = 1.5,       # ← NEW: focal loss (hard malignant samples)

        # ── Augmentation ─────────────────────────────────────
        mosaic       = 1.0,
        close_mosaic = 30,
        mixup        = 0.15,
        degrees      = 10,
        translate    = 0.10,
        scale        = 0.60,
        fliplr       = 0.5,
        erasing      = 0.4,
        hsv_h        = 0.015,
        hsv_s        = 0.7,
        hsv_v        = 0.4,

        # ── Training control ──────────────────────────────────
        patience    = 80,
        amp         = True,       # FP16 — saves ~30% VRAM on Maxwell
        pretrained  = True,
        seed        = 42,
        workers     = WORKERS,    # 0 on Windows

        # ── Output ───────────────────────────────────────────
        project  = str(PROJECT),
        name     = "ONCO_V2_SEG_M4000_300",
        exist_ok = True,
        plots    = True,
        save     = True,
    )

    # ── Test evaluation ──────────────────────────────────────────
    metrics = model.val(
        data   = str(DATA_YAML),
        split  = "test",
        imgsz  = 1024,
        conf   = 0.05,       # low threshold → maximize malignant recall
        iou    = 0.40,
        device = DEVICE,
    )

    # ── Metrics report ───────────────────────────────────────────
    import numpy as np

    def f1(p, r):
        p, r = np.asarray(p), np.asarray(r)
        d = p + r
        return np.where(d > 0, 2 * p * r / d, 0.0)

    seg    = metrics.seg
    p_seg  = np.asarray(seg.p)
    r_seg  = np.asarray(seg.r)
    f1_seg = f1(p_seg, r_seg)
    box    = metrics.box
    p_box  = np.asarray(box.p)
    r_box  = np.asarray(box.r)
    f1_box = f1(p_box, r_box)

    SEP = "=" * 56
    sep = "-" * 56

    print(f"\n{SEP}")
    print("  SEGMENTATION  (test split)")
    print(SEP)
    print(f"  {'Metric':<22}  {'Mean':>8}  {'Benign':>8}  {'Malignant':>10}")
    print(sep)
    print(f"  {'Precision':<22}  {seg.mp:>8.4f}  {p_seg[0]:>8.4f}  {p_seg[1]:>10.4f}")
    print(f"  {'Recall':<22}  {seg.mr:>8.4f}  {r_seg[0]:>8.4f}  {r_seg[1]:>10.4f}")
    print(f"  {'F1':<22}  {f1_seg.mean():>8.4f}  {f1_seg[0]:>8.4f}  {f1_seg[1]:>10.4f}")
    print(sep)
    print(f"  {'mAP@50':<22}  {seg.map50:>8.4f}")
    print(f"  {'mAP@50-95':<22}  {seg.map:>8.4f}")
    print(f"  {'AP50 – Benign':<22}  {seg.ap50[0]:>8.4f}")
    print(f"  {'AP50 – Malignant':<22}  {seg.ap50[1]:>8.4f}")

    print(f"\n{SEP}")
    print("  DETECTION BOX  (test split)")
    print(SEP)
    print(f"  {'Metric':<22}  {'Mean':>8}  {'Benign':>8}  {'Malignant':>10}")
    print(sep)
    print(f"  {'Precision':<22}  {box.mp:>8.4f}  {p_box[0]:>8.4f}  {p_box[1]:>10.4f}")
    print(f"  {'Recall':<22}  {box.mr:>8.4f}  {r_box[0]:>8.4f}  {r_box[1]:>10.4f}")
    print(f"  {'F1':<22}  {f1_box.mean():>8.4f}  {f1_box[0]:>8.4f}  {f1_box[1]:>10.4f}")
    print(sep)
    print(f"  {'mAP@50':<22}  {box.map50:>8.4f}")
    print(f"  {'mAP@50-95':<22}  {box.map:>8.4f}")

    print(f"\n{SEP}")
    print("  INFERENCE SPEED")
    print(SEP)
    for k, v in metrics.speed.items():
        print(f"  {k:<22}  {v:>8.2f} ms/image")

    print(f"\n{SEP}")
    print("  QUICK SUMMARY")
    print(SEP)
    print(f"  Seg  mAP50={seg.map50:.4f}  mAP50-95={seg.map:.4f}"
          f"  F1={f1_seg.mean():.4f}")
    print(f"  Box  mAP50={box.map50:.4f}  mAP50-95={box.map:.4f}"
          f"  F1={f1_box.mean():.4f}")
    print(f"  Malignant recall: {r_seg[1]:.4f}  "
          f"({'✅ improved' if r_seg[1] > 0.30 else '⚠ still low'})")
    print(SEP)


if __name__ == "__main__":
    main()