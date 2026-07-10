import pydicom
import xml.etree.ElementTree as ET
import os
import cv2
import numpy as np
from typing import List, Tuple

# Path Configuration
BASE_PATH = r"C:\Users\student2\BreastCancerDetection\datasets\1\INbreast Release 1.0"
IMG_OUT = r"C:\Users\student2\BreastCancerDetection\datasets\train\images"
LBL_OUT = r"C:\Users\student2\BreastCancerDetection\datasets\train\labels"

os.makedirs(IMG_OUT, exist_ok=True)
os.makedirs(LBL_OUT, exist_ok=True)

def dicom_to_png(dcm_path: str, out_path: str) -> Tuple[int, int]:
    ds = pydicom.dcmread(dcm_path)
    img = ds.pixel_array.astype(np.float32)
    
    # Normalize to 0-255
    rescaled_img = (np.maximum(img, 0) / img.max()) * 255
    final_img = rescaled_img.astype(np.uint8)
    
    # FIX: Ensure we pass a standard numpy array to imwrite
    cv2.imwrite(out_path, final_img)
    return int(ds.Columns), int(ds.Rows)

def parse_inbreast_xml(xml_path: str, w: int, h: int) -> List[str]:
    tree = ET.parse(xml_path)
    root = tree.getroot()
    all_polygons = []
    
    for array in root.findall(".//array"):
        points = []
        for s in array.findall("string"):
            # FIX: Handle potential NoneType from empty string tags
            val = s.text
            if val and '(' in val:
                coords = val.strip('()').split(',')
                if len(coords) == 2:
                    norm_x = float(coords[0]) / w
                    norm_y = float(coords[1]) / h
                    points.append(f"{norm_x:.6f} {norm_y:.6f}")
        
        if len(points) >= 3:
            all_polygons.append(f"0 {' '.join(points)}")
    return all_polygons

def main():
    dicom_folder = os.path.join(BASE_PATH, "AllDICOMs")
    xml_folder = os.path.join(BASE_PATH, "AllXML")

    # Verify folders exist before looping
    if not os.path.exists(dicom_folder) or not os.path.exists(xml_folder):
        print("Error: Source folders not found. Check BASE_PATH.")
        return

    processed_count = 0
    for f in os.listdir(dicom_folder):
        if f.endswith(".dcm"):
            # Per README: 1st 8 digits link DICOM to XML [cite: 2, 4]
            file_id = f.split('_')[0] 
            dcm_path = os.path.join(dicom_folder, f)
            xml_path = os.path.join(xml_folder, f"{file_id}.xml")
            
            if os.path.exists(xml_path):
                img_name = f"{file_id}.png"
                width, height = dicom_to_png(dcm_path, os.path.join(IMG_OUT, img_name))
                
                polygons = parse_inbreast_xml(xml_path, width, height)
                if polygons:
                    with open(os.path.join(LBL_OUT, f"{file_id}.txt"), 'w') as label_file:
                        label_file.write("\n".join(polygons))
                    processed_count += 1

    print(f"Success! Processed {processed_count} images and labels.")

if __name__ == "__main__":
    main()