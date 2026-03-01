import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, Upload, Camera, ArrowLeft, AlertCircle, CheckCircle, Shield, Droplets, Info, Volume2 } from 'lucide-react';
import axios from 'axios';

function App() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const API_URL = "http://localhost:8000/predict";

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      // Small timeout to ensure the video ref is mapped when React renders it
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (err) {
      console.error("Error accessing camera", err);
      alert("Could not access the camera. Please check permissions.");
      setIsCameraOpen(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg");
      
      stopCamera();
      setImagePreview(dataUrl);
      
      fetch(dataUrl)
        .then(res => res.blob())
        .then(blob => {
          const file = new File([blob], "camera_capture.jpg", { type: "image/jpeg" });
          setSelectedImage(file);
        });
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const uploadForDiagnosis = async () => {
    if (!selectedImage) return;
    setIsLoading(true);
    
    const formData = new FormData();
    formData.append("file", selectedImage);

    try {
      const response = await axios.post(API_URL, formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
      setDiagnosis(response.data);
    } catch (error) {
      console.error("Diagnosis failed", error);
      alert("Error contacting the server. Is the backend running?");
    } finally {
      setIsLoading(false);
    }
  };

  const resetAll = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setDiagnosis(null);
    stopCamera();
  };

  const playVoice = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Voice output not supported in this browser.");
    }
  };

  return (
    <div className="min-h-screen bg-cover bg-center bg-fixed w-full flex flex-col items-center justify-center font-sans overflow-x-hidden p-4 relative"
         style={{ backgroundImage: "url('https://images.unsplash.com/photo-1595185906660-3af7e1fe6a9b?q=80&w=2670&auto=format&fit=crop')" }}>
      
      {/* Dark overlay for better readability */}
      <div className="absolute inset-0 bg-leafDark/30 backdrop-blur-sm z-0"></div>

      <nav className="w-full max-w-4xl flex items-center justify-between p-4 z-10 glass-card rounded-2xl mb-8 mt-4 shadow-xl">
        <div className="flex items-center space-x-3 text-leafDark">
          <Leaf className="w-8 h-8 text-farmGreen" />
          <h1 className="text-2xl font-bold tracking-tight">Smart Crop Doctor 🌱</h1>
        </div>
        {diagnosis && (
             <button onClick={resetAll} className="flex items-center text-farmGreen font-medium hover:text-leafDark transition">
               <ArrowLeft className="w-5 h-5 mr-1" /> Back
             </button>
        )}
      </nav>

      <main className="w-full max-w-md z-10 flex-grow flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {!imagePreview && !diagnosis && !isCameraOpen && (
            <motion.div
              key="home"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="glass-card w-full p-8 rounded-3xl shadow-2xl flex flex-col items-center"
            >
              <h2 className="text-3xl font-bold text-center text-leafDark mb-4">
                Check Your Crop's Health
              </h2>
              <p className="text-center text-earthBrown mb-8">
                Upload a clear picture of the affected leaf to get an instant diagnosis and expert advice.
              </p>
              
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleImageUpload}
              />
              
              <div className="w-full space-y-4">
                <button
                  onClick={() => {
                    fileInputRef.current.removeAttribute("capture");
                    fileInputRef.current.click();
                  }}
                  className="w-full py-4 px-6 bg-farmGreen hover:bg-leafDark text-white rounded-xl shadow-lg transition-all flex justify-center items-center text-lg font-semibold transform hover:scale-105"
                >
                  <Upload className="w-6 h-6 mr-3" /> Upload Image
                </button>
                
                <button
                  onClick={startCamera}
                  className="w-full py-4 px-6 bg-white hover:bg-farmLight text-farmGreen border-2 border-farmGreen rounded-xl shadow-lg transition-all flex justify-center items-center text-lg font-semibold transform hover:scale-105"
                >
                  <Camera className="w-6 h-6 mr-3" /> Capture from Camera
                </button>
              </div>
            </motion.div>
          )}

          {isCameraOpen && (
            <motion.div
              key="camera"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass-card w-full p-6 rounded-3xl shadow-2xl flex flex-col items-center"
            >
              <h3 className="text-xl font-bold text-leafDark mb-4 flex items-center">
                 <Camera className="w-5 h-5 mr-2"/> Default Camera
              </h3>
              <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-inner mb-6 border-4 border-white bg-black flex items-center justify-center">
                <video 
                   ref={videoRef} 
                   autoPlay 
                   playsInline 
                   className="w-full h-full object-cover" 
                />
              </div>
              
              <div className="flex w-full space-x-4">
                <button
                  onClick={stopCamera}
                  className="flex-1 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  onClick={capturePhoto}
                  className="flex-1 py-3 bg-farmGreen hover:bg-leafDark text-white rounded-xl font-semibold transition shadow-md flex justify-center items-center"
                >
                  Capture
                </button>
              </div>
            </motion.div>
          )}

          {imagePreview && !diagnosis && !isCameraOpen && (
            <motion.div
              key="preview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="glass-card w-full p-6 rounded-3xl shadow-2xl flex flex-col items-center"
            >
              <h3 className="text-xl font-bold text-leafDark mb-4">Image Preview</h3>
              <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-inner mb-6 border-4 border-white">
                <img src={imagePreview} alt="Crop Leaf" className="w-full h-full object-cover" />
              </div>
              
              <div className="flex w-full space-x-4">
                <button
                  onClick={resetAll}
                  className="flex-1 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-semibold transition"
                >
                  Retake
                </button>
                <button
                  onClick={uploadForDiagnosis}
                  disabled={isLoading}
                  className="flex-1 py-3 bg-farmGreen hover:bg-leafDark text-white rounded-xl font-semibold transition shadow-md flex justify-center items-center disabled:opacity-70"
                >
                  {isLoading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-6 h-6 border-2 border-white border-t-transparent rounded-full"
                    />
                  ) : (
                    "Analyze"
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {diagnosis && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-2xl px-4 pb-8"
            >
              <div className="glass-card p-6 md:p-8 rounded-3xl shadow-2xl">
                {/* Result Header */}
                <div className="flex flex-col md:flex-row gap-6 items-center">
                  <div className="w-32 h-32 md:w-40 md:h-40 rounded-2xl overflow-hidden shadow-md flex-shrink-0 border-4 border-white">
                     <img src={imagePreview} alt="crop preview" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-col items-center md:items-start text-center md:text-left flex-grow w-full">
                     <div className={`px-4 py-1 rounded-full text-sm font-bold tracking-wide shadow-sm flex items-center mb-2 ${diagnosis.is_healthy ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {diagnosis.is_healthy ? <CheckCircle className="w-4 h-4 mr-1"/> : <AlertCircle className="w-4 h-4 mr-1"/>}
                        {diagnosis.is_healthy ? "Healthy Plant" : "Disease Detected"}
                     </div>
                     <h2 className="text-3xl font-bold text-leafDark mb-1">{diagnosis.disease_name}</h2>
                     
                     {/* Confidence Bar */}
                     <div className="w-full mt-3">
                         <div className="flex justify-between text-xs text-earthBrown font-medium mb-1">
                             <span>AI Confidence</span>
                             <span>{(diagnosis.confidence * 100).toFixed(1)}%</span>
                         </div>
                         <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
                             <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${diagnosis.confidence * 100}%` }}
                                transition={{ duration: 1, delay: 0.5 }}
                                className={`h-full ${diagnosis.confidence > 0.9 ? 'bg-farmGreen' : 'bg-yellow-500'}`}
                             />
                         </div>
                     </div>
                  </div>
                </div>

                <div className="border-t border-gray-300/50 my-6"></div>

                {/* AI Explanation / Audio */}
                <div className="bg-white/80 rounded-2xl p-5 mb-6 relative shadow-sm border border-farmGreen/20">
                    <button 
                       onClick={() => playVoice(diagnosis.llm_explanation)}
                       className="absolute top-4 right-4 p-2 bg-farmLight text-farmGreen rounded-full hover:bg-farmGreen hover:text-white transition-colors shadow-sm"
                       title="Read aloud"
                    >
                       <Volume2 className="w-5 h-5"/>
                    </button>
                    <h3 className="flex items-center font-semibold text-lg text-leafDark mb-2">
                       <Info className="w-5 h-5 mr-2 text-farmGreen"/> Farmer's Advice
                    </h3>
                    <p className="text-gray-700 leading-relaxed pr-10">
                       {diagnosis.llm_explanation}
                    </p>
                </div>

                {/* Details Section */}
                {!diagnosis.is_healthy && (
                  <div className="space-y-4">
                     <div className="bg-orange-50/70 p-4 rounded-xl border border-orange-100">
                         <h4 className="flex items-center font-bold text-orange-800 mb-2">
                            <AlertCircle className="w-4 h-4 mr-2"/> Cause
                         </h4>
                         <p className="text-orange-900 text-sm">{diagnosis.cause}</p>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-blue-50/70 p-4 rounded-xl border border-blue-100">
                           <h4 className="flex items-center font-bold text-blue-800 mb-2">
                               <Shield className="w-4 h-4 mr-2"/> Chemical Control
                           </h4>
                           <ul className="list-disc pl-5 text-sm text-blue-900 space-y-1">
                              {diagnosis.pesticides_chemical.map((p, i) => <li key={i}>{p}</li>)}
                           </ul>
                        </div>
                        <div className="bg-green-50/70 p-4 rounded-xl border border-green-100">
                           <h4 className="flex items-center font-bold text-green-800 mb-2">
                               <Leaf className="w-4 h-4 mr-2"/> Organic Control
                           </h4>
                           <ul className="list-disc pl-5 text-sm text-green-900 space-y-1">
                              {diagnosis.pesticides_organic.map((p, i) => <li key={i}>{p}</li>)}
                           </ul>
                        </div>
                     </div>

                     <div className="bg-teal-50/70 p-4 rounded-xl border border-teal-100">
                         <h4 className="flex items-center font-bold text-teal-800 mb-2">
                            <Droplets className="w-4 h-4 mr-2"/> Dosage & Application
                         </h4>
                         <p className="text-teal-900 text-sm">{diagnosis.dosage}</p>
                     </div>

                     <div className="bg-yellow-50/70 p-4 rounded-xl border border-yellow-100">
                         <h4 className="flex items-center font-bold text-yellow-800 mb-2">
                            <CheckCircle className="w-4 h-4 mr-2"/> Prevention Steps
                         </h4>
                         <ul className="list-decimal pl-5 text-sm text-yellow-900 space-y-1">
                            {diagnosis.prevention.map((step, i) => <li key={i}>{step}</li>)}
                         </ul>
                     </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      
      {/* Footer */}
      <footer className="w-full text-center py-4 z-10 text-white/80 text-sm backdrop-blur-sm mt-8">
         Developed for Hackathon • GenAI Plant Health Diagnostics
      </footer>
    </div>
  );
}

export default App;
