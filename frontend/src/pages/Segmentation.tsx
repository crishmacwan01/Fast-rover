import { useState } from 'react';
import axios from 'axios';
import { Rocket } from 'lucide-react';
import ImageUploader from '../components/ImageUploader';

function Segmentation() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [segmentedImage, setSegmentedImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const API_URL = "http://127.0.0.1:8000/api";

  const handleUpload = async (file: File) => {
    setIsUploading(true);
    setErrorMsg(null);
    try {
      // Show local immediately
      setOriginalImage(URL.createObjectURL(file));
      setSegmentedImage(null);

      const formData = new FormData();
      formData.append("file", file);
      
      const res = await axios.post(`${API_URL}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      
      if (res.data.error) {
        setErrorMsg(res.data.error);
      } else if (res.data.segmented_image) {
        setSegmentedImage(res.data.segmented_image);
      }
      
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to process image. Make sure the backend model is loaded properly.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setOriginalImage(null);
    setSegmentedImage(null);
    setErrorMsg(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Rocket className="text-blue-500 w-8 h-8" />
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
            Lunar AI Segmentation
          </h1>
        </div>
        {originalImage && (
          <button 
            onClick={handleReset}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-md transition-colors font-medium text-sm border border-slate-700 hover:border-slate-600"
          >
            Test Another Image
          </button>
        )}
      </header>
      
      <main className="flex flex-col gap-6 items-center">
        {errorMsg && (
          <div className="w-full bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg text-sm text-center">
            {errorMsg}
          </div>
        )}

        {!originalImage ? (
          <div className="w-full mt-12 animate-in fade-in zoom-in duration-500">
            <h2 className="text-xl font-semibold mb-6 text-center text-slate-300">
              Upload Lunar Image to Test U-Net
            </h2>
            <ImageUploader onUpload={handleUpload} isUploading={isUploading} />
          </div>
        ) : (
          <div className="w-full grid md:grid-cols-2 gap-8 animate-in fade-in zoom-in duration-500">
            {/* Original Input */}
            <div className="flex flex-col items-center bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-xl">
              <h3 className="text-lg font-medium text-slate-300 mb-4">Original Image</h3>
              <img 
                src={originalImage} 
                alt="Original" 
                className="max-w-full h-auto max-h-[60vh] object-contain rounded-lg shadow-md bg-slate-900 border border-slate-700/50" 
              />
            </div>

            {/* Model Output */}
            <div className="flex flex-col items-center bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-xl">
              <h3 className="text-lg font-medium text-blue-400 mb-4">Segmented Output (RGB)</h3>
              {isUploading ? (
                <div className="h-[30vh] md:h-full w-full flex flex-col items-center justify-center text-slate-400 bg-slate-900/50 rounded-lg">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
                  <p>Processing with U-Net Model...</p>
                </div>
              ) : segmentedImage ? (
                <img 
                  src={segmentedImage} 
                  alt="Segmented output" 
                  className="max-w-full h-auto max-h-[60vh] object-contain rounded-lg shadow-md bg-slate-900 border border-blue-500/30" 
                />
              ) : (
                <div className="h-[30vh] md:h-full w-full flex items-center justify-center text-slate-500 italic bg-slate-900/50 rounded-lg">
                  No output available
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Segmentation;
