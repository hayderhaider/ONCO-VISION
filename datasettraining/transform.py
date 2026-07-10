from pathlib import Path
from ultralytics import YOLO

DATA_YAML = Path(r"C:\Users\student2\BreastCancerDetection\datasets\ONCO_VISION_TEXTURED_V2\onco_texture_v2.yaml")
PROJECT = Path(r"C:\Users\student2\BreastCancerDetection\runs_onco_v2")

# load your trained model, not the base model
model = YOLO(
    r"C:\Users\student2\BreastCancerDetection\runs_onco_v2\ONCO_VISION_V2_BALANCED_300\weights\best.pt"
)

model.train(
    data=str(DATA_YAML),
    task="detect",

    epochs=100,          # extra fine-tuning epochs
    imgsz=1024,
    batch=4,
    device=0,

    optimizer="AdamW",
    lr0=0.00005,         # much lower LR to preserve learned knowledge
    lrf=0.01,
    weight_decay=0.0005,

    patience=50,
    pretrained=True,
    amp=True,
    seed=42,

    # reduce aggressive augmentation
    mosaic=0.3,
    close_mosaic=20,
    mixup=0.05,
    degrees=3,
    translate=0.05,
    scale=0.25,
    fliplr=0.5,

    # focus more on classification + localization
    cls=5.0,
    box=10.0,
    dfl=2.0,

    workers=0,
    project=str(PROJECT),
    name="ONCO_VISION_V2_FINE_TUNE_MALIGNANT",
    exist_ok=True,
    plots=True
)