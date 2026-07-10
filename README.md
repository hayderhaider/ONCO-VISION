# ONCO-VISION

ONCO-VISION is an AI-powered breast cancer detection system designed to assist radiologists by analyzing mammography images using deep learning and texture analysis techniques.

The project consists of a complete full-stack application with a web interface, backend services, and deep learning models for breast cancer detection and segmentation.

---

## Features

- Breast mammography image upload
- AI-based breast cancer detection
- Lesion segmentation using YOLO
- Classification of detected lesions
- Secure authentication system
- Modern responsive web interface
- REST API backend
- Model training and evaluation scripts

---

## Technologies Used

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS

### Backend

- Python
- FastAPI / Flask (update according to your backend)
- OpenCV

### Artificial Intelligence

- PyTorch
- Ultralytics YOLO
- CNN Models
- Laws' Texture Energy Measures

---

## Installation

### Clone the repository

```bash
git clone https://github.com/hayderhaider/ONCO-VISION.git
cd ONCO-VISION
```

### Install Frontend

```bash
cd frontend
npm install
npm run dev
```

### Install Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
```

---

## AI Model

The AI pipeline includes:

1. Image preprocessing
2. Texture feature extraction using Laws' filters
3. Lesion detection and segmentation using YOLO
4. Breast lesion classification
5. Result visualization

---

## Dataset

This project was trained using publicly available mammography dataset :
- INbreast

The datasets are **not included** in this repository due to licensing restrictions.

---
 

## Future Improvements

- Mobile application
- Real-time prediction
- Multi-language support
- Cloud deployment
- Biometric authentication
- Explainable AI (XAI)

---

## License

This project is intended for academic and research purposes.

---

## Author

**Hayder Haider**

Master's Project

Breast Cancer Detection Based on Texture Analysis and Deep Learning Techniques
