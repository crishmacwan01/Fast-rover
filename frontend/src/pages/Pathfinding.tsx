import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Target, Map as MapIcon, RotateCcw, Route, Rocket } from 'lucide-react';
import ImageUploader from '../components/ImageUploader';

function Pathfinding() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [startPoint, setStartPoint] = useState<[number, number] | null>(null);
  const [endPoint, setEndPoint] = useState<[number, number] | null>(null);
  const [path, setPath] = useState<[number, number][]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isProcessingUpload, setIsProcessingUpload] = useState(false);
  const [result, setResult] = useState<{algo: string, explanation: string, cost: number} | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const GRID_SIZE = 100;
  const API_URL = "http://127.0.0.1:8000/api";

  const handleUpload = async (file: File) => {
    // Show user a local URL, but immediately run the backend model to get the Red/Green map
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    setIsProcessingUpload(true);
    setStartPoint(null);
    setEndPoint(null);
    setPath([]);
    setResult(null);
    setErrorMsg("Generating heat-map layout..."); // temporary status
    
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      const res = await axios.post(`${API_URL}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      
      if (res.data.error) {
        setErrorMsg(res.data.error);
        fallbackLocalImage(url);
      } else if (res.data.segmented_image) {
        setErrorMsg(null);
        setImageSrc(res.data.segmented_image); // Update src for display
        const img = new Image();
        img.src = res.data.segmented_image;
        img.onload = () => {
          imageRef.current = img;
          drawCanvas();
        };
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to generate segmentation mask. Using raw image (Pathfinding will ignore uncolored obstacles).");
      fallbackLocalImage(url);
    } finally {
      setIsProcessingUpload(false);
    }
  };

  const fallbackLocalImage = (url: string) => {
    const img = new Image();
    img.src = url;
    img.onload = () => {
      imageRef.current = img;
      drawCanvas();
    };
  };

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !imageRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions to match image
    canvas.width = imageRef.current.width;
    canvas.height = imageRef.current.height;

    // Draw base image
    ctx.drawImage(imageRef.current, 0, 0);

    // Draw Path
    if (path.length > 0) {
      ctx.beginPath();
      // Path nodes are in [y, x] for the 100x100 grid. Mapping back to canvas coords:
      const scaleX = canvas.width / GRID_SIZE;
      const scaleY = canvas.height / GRID_SIZE;
      
      const first = path[0];
      ctx.moveTo((first[1] + 0.5) * scaleX, (first[0] + 0.5) * scaleY);
      
      for (let i = 1; i < path.length; i++) {
        const point = path[i];
        ctx.lineTo((point[1] + 0.5) * scaleX, (point[0] + 0.5) * scaleY);
      }
      ctx.strokeStyle = '#3b82f6'; // Blue-500
      ctx.lineWidth = Math.max(2, canvas.width / 150);
      ctx.stroke();

      // Optional: Draw a "Rover" on the path briefly or at the end
      const last = path[path.length - 1];
      ctx.beginPath();
      ctx.arc((last[1] + 0.5) * scaleX, (last[0] + 0.5) * scaleY, canvas.width / 100, 0, Math.PI * 2);
      ctx.fillStyle = "white";
      ctx.fill();
      ctx.strokeStyle = "black";
      ctx.stroke();
    }

    // Draw Start Point
    if (startPoint) {
      ctx.beginPath();
      ctx.arc(startPoint[0], startPoint[1], Math.max(5, canvas.width / 80), 0, Math.PI * 2);
      ctx.fillStyle = '#10b981'; // Emerald-500
      ctx.fill();
      ctx.strokeStyle = 'white';
      ctx.setLineDash([]);
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Draw End Point
    if (endPoint) {
      ctx.beginPath();
      ctx.arc(endPoint[0], endPoint[1], Math.max(5, canvas.width / 80), 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444'; // Red-500
      ctx.fill();
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  };

  // Re-draw canvas whenever these state properties change
  useEffect(() => {
    drawCanvas();
  }, [startPoint, endPoint, path]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const x = Math.round((e.clientX - rect.left) * scaleX);
    const y = Math.round((e.clientY - rect.top) * scaleY);

    if (!startPoint) {
      setStartPoint([x, y]);
    } else if (!endPoint) {
      setEndPoint([x, y]);
    } else {
      // If both are set, clear down and start over
      setStartPoint([x, y]);
      setEndPoint(null);
      setPath([]);
      setResult(null);
      setErrorMsg(null);
    }
  };

  const extractGrid = (): number[][] => {
    if (!imageRef.current) return [];
    
    // Create an off-screen canvas to downscale
    const offCanvas = document.createElement('canvas');
    offCanvas.width = GRID_SIZE;
    offCanvas.height = GRID_SIZE;
    const ctx = offCanvas.getContext('2d');
    if (!ctx) return [];
    
    ctx.drawImage(imageRef.current, 0, 0, GRID_SIZE, GRID_SIZE);
    const imageData = ctx.getImageData(0, 0, GRID_SIZE, GRID_SIZE);
    const data = imageData.data;
    
    const grid: number[][] = [];
    for (let y = 0; y < GRID_SIZE; y++) {
      const row: number[] = [];
      for (let x = 0; x < GRID_SIZE; x++) {
        const idx = (y * GRID_SIZE + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        
        // Define traversal weights based on mask color
        let cost = 5; 
        
        // Thresholds for obstacle (Red) vs safe (Green)
        if (r > g + 40 && r > b + 40) {
          cost = 1_000_000; // Obstacle
        } else if (g > r + 30 && g > b + 30) {
          cost = 1; // Safe traversable
        }
        
        row.push(cost);
      }
      grid.push(row);
    }
    
    return grid;
  };

  const handleFindPath = async (algorithm: "astar" | "dijkstra" | "both") => {
    if (!startPoint || !endPoint || !imageRef.current || !canvasRef.current) {
      setErrorMsg("Please select both a start and end point on the canvas first.");
      return;
    }

    setIsProcessing(true);
    setErrorMsg(null);
    setResult(null);
    setPath([]);

    try {
      const grid = extractGrid();
      const canvas = canvasRef.current;
      
      // Map canvas coordinates to grid scale (0-99)
      const startGridY = Math.floor(startPoint[1] * (GRID_SIZE / canvas.height));
      const startGridX = Math.floor(startPoint[0] * (GRID_SIZE / canvas.width));
      const endGridY = Math.floor(endPoint[1] * (GRID_SIZE / canvas.height));
      const endGridX = Math.floor(endPoint[0] * (GRID_SIZE / canvas.width));

      const res = await axios.post(`${API_URL}/pathfind`, {
        grid: grid,
        start: [startGridY, startGridX],
        end: [endGridY, endGridX],
        algorithm: algorithm
      });

      if (res.data.error) {
        setErrorMsg(res.data.error);
      } else {
        setPath(res.data.path);
        setResult({
          algo: res.data.algorithm,
          explanation: res.data.explanation,
          cost: res.data.cost
        });
      }

    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to communicate with computing server.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-24">
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <MapIcon className="text-violet-500 w-8 h-8" />
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-fuchsia-400">
            Rover Path Planning
          </h1>
        </div>
      </header>

      {!imageSrc ? (
        <div className="w-full mt-12 animate-in fade-in zoom-in duration-500">
          <h2 className="text-xl font-semibold mb-6 text-center text-slate-300">
            Upload Segmented Map to Plan Route
          </h2>
          <ImageUploader onUpload={handleUpload} isUploading={false} />
          <p className="text-slate-500 text-sm text-center mt-6 max-w-lg mx-auto">
            Please upload a segmented output image containing Red (obstacle) and Green (traversable) masks for optimal AI routing. 
          </p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Controls Panel */}
          <div className="lg:col-span-1 space-y-6 bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl self-start">
            <h3 className="text-lg font-medium text-slate-200 border-b border-slate-700 pb-2">
              Mission Control
            </h3>
            
            <div className="space-y-4 text-sm text-slate-300 tracking-wide">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-emerald-500 border border-white"></div>
                <span className={startPoint ? "text-emerald-400 font-semibold" : ""}>
                  1. Set Start Point
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-red-500 border border-white"></div>
                <span className={endPoint ? "text-red-400 font-semibold" : ""}>
                  2. Set End Point
                </span>
              </div>
            </div>

            <div className="pt-4 space-y-3">
              <button 
                onClick={() => handleFindPath('astar')}
                disabled={!startPoint || !endPoint || isProcessing}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors text-white font-medium"
              >
                {isProcessing ? <RotateCcw className="w-4 h-4 animate-spin" /> : <Route className="w-4 h-4" />}
                Run A*
              </button>
              
              <button 
                onClick={() => handleFindPath('dijkstra')}
                disabled={!startPoint || !endPoint || isProcessing}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors text-white font-medium"
              >
                {isProcessing ? <RotateCcw className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
                Run Dijkstra
              </button>
              
              <button 
                onClick={() => handleFindPath('both')}
                disabled={!startPoint || !endPoint || isProcessing}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-md shadow-md transition-colors text-white font-medium"
              >
                {isProcessing ? <RotateCcw className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
                Run Parallel & Compare
              </button>
              
              <button 
                onClick={() => {
                  setStartPoint(null);
                  setEndPoint(null);
                  setPath([]);
                  setResult(null);
                  setErrorMsg(null);
                }}
                className="w-full py-2 bg-transparent text-slate-400 hover:text-slate-200 text-sm mt-4 transition-colors"
              >
                Reset Markers
              </button>
            </div>
            
            {errorMsg && (
              <div className="p-3 bg-red-900/30 border border-red-500/50 rounded-md text-red-300 text-xs">
                {errorMsg}
              </div>
            )}
            
            {result && (
              <div className="p-4 bg-emerald-900/20 border border-emerald-500/30 rounded-lg space-y-2 animate-in slide-in-from-bottom-4 fade-in duration-500">
                <h4 className="text-emerald-400 font-semibold text-sm">Path Found!</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {result.explanation}
                </p>
                <div className="pt-2 flex justify-between text-xs text-slate-400 border-t border-slate-700/50 mt-2">
                  <span>Cost Score:</span>
                  <span className="font-mono text-emerald-300">{result.cost.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Canvas Region */}
          <div className="lg:col-span-3 flex justify-center items-center bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-2xl relative min-h-[50vh]">
            {isProcessingUpload ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 backdrop-blur-sm z-10">
                 <RotateCcw className="w-10 h-10 text-blue-500 animate-spin mb-4" />
                 <p className="text-blue-200 font-medium">Segmenting Image Terrain...</p>
                 <p className="text-slate-400 text-sm mt-2">Converting uncolored pixels to traversable heat-maps</p>
              </div>
            ) : null}
            
            <canvas 
              ref={canvasRef}
              onClick={!isProcessingUpload ? handleCanvasClick : undefined}
              className={`max-w-full max-h-[75vh] object-contain touch-none ${isProcessingUpload ? 'opacity-30' : 'cursor-crosshair'}`}
            />
            {(!startPoint || !endPoint) && !isProcessingUpload && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-800/80 backdrop-blur pointer-events-none px-4 py-2 rounded-full border border-slate-600/50 text-sm text-slate-200 shadow-xl animate-pulse">
                Click map to select {!startPoint ? "start" : "end"} destination
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Pathfinding;
