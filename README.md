# Smart Crop Doctor 🌱

An end-to-end GenAI-powered Plant Disease Detection web application designed for farmers with a mobile-friendly, intuitive interface. 

## Features
* **AI Image Diagnosis:** Detects plant diseases instantly using advanced Computer Vision (MobileNetV2 Transfer Learning).
* **GenAI Farmer Explanations:** Integrates LLM (Gemini 1.5) to provide a simple, localized, empathetic explanation of the disease and next steps.
* **Text-to-Speech:** Accessible voice reading of the diagnosis for illiterate or visually-impaired farmers.
* **Holistic Treatment Plan:** Chemical and organic pesticide recommendations. 
* **Beautiful Mobile UI:** Soft farm-green themes, smooth framer-motion animations, camera uploading.

## Project Structure
* `/backend`: FastAPI Python server, prediction script, GenAI handling, and mock database.
* `/frontend`: React + Tailwind CSS web application (Vite).
* `/model_training`: TensorFlow/Keras Python notebook script, defining augmented data pipelines, model building, and fine-tuning.

## Getting Started (Hackathon Presentation)

### 1. Train the Deep Learning Model (Optional)
If you have the PlantVillage dataset downloaded to `model_training/dataset/PlantVillage`:
```bash
cd model_training
pip install -r requirements.txt (with tensorflow)
python train.py
```
*Note: A fallback inference script is included in the backend in case the `.h5` model isn't trained yet.*

### 2. Run the Backend API
```bash
cd backend
pip install -r requirements.txt
# Export your LLM token if available (Optional, has a fallback built-in)
# export GOOGLE_API_KEY="your-gemini-key"
uvicorn main:app --reload
```
*The API will run on `http://localhost:8000`.*

### 3. Run the Frontend App
```bash
cd frontend
npm install
npm run dev
```
*The UI will run on `http://localhost:5173`. Open this URL in your browser or a mobile testing device.*

## Production Deployment Checklist
- [ ] Connect `disease_info.json` to a real NoSQL Database like MongoDB.
- [ ] Implement user authentication to save past scans for farmers.
- [ ] Containerize backend and frontend with Docker.
- [ ] Deploy FastAPI to an AWS EC2 instance or Render.
- [ ] Host React Frontend on Vercel or Netlify.
- [ ] Serve `.h5` or TFLite models using a dedicated inference server like TorchServe/TF Serving for scalability.
