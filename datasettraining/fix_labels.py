from pathlib import Path
import shutil

BASE = Path(
    r"C:\Users\student2\BreastCancerDetection\datasets\ONCO_VISION_TEXTURED_V2"
)

suffixes = [
    "_clahe",
    "_e5l5",
    "_e5s5",
    "_l5s5",
    "_r5r5"
]

for split in ["train", "val", "test"]:

    print(f"\n===== {split.upper()} =====")

    images_dir = BASE / split / "images"
    labels_dir = BASE / split / "labels"

    created = 0

    for img in images_dir.glob("*.png"):

        stem = img.stem

        found = False

        for suf in suffixes:

            if stem.endswith(suf):

                original_name = stem.replace(suf, "")

                src_label = labels_dir / f"{original_name}.txt"

                dst_label = labels_dir / f"{stem}.txt"

                if src_label.exists():

                    shutil.copy(src_label, dst_label)
                    created += 1

                found = True
                break

        if not found:
            continue

    print(f"Created labels: {created}")