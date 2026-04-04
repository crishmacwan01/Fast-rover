import React, { useRef, useEffect, useState } from 'react';

interface Point {
  x: number;
  y: number;
}

interface InteractiveCanvasProps {
  imageSrc: string;
  startPt: Point | null;
  endPt: Point | null;
  path: Point[];
  onSetStart: (pt: Point) => void;
  onSetEnd: (pt: Point) => void;
}

const InteractiveCanvas: React.FC<InteractiveCanvasProps> = ({
  imageSrc, startPt, endPt, path, onSetStart, onSetEnd
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);
  const [dimensions, setDimensions] = useState({ w: 0, h: 0 });

  // Load image
  useEffect(() => {
    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      setImgObj(img);
    };
  }, [imageSrc]);

  // Handle Resize and drawing
  useEffect(() => {
    if (!imgObj || !canvasRef.current || !containerRef.current) return;
    
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Calculate aspect ratio fit
    const availableWidth = container.clientWidth;
    // Set max height to keep it in viewport
    const availableHeight = window.innerHeight * 0.6; 
    
    // Scale to fit
    const scale = Math.min(
      availableWidth / imgObj.naturalWidth,
      availableHeight / imgObj.naturalHeight
    );
    
    const w = imgObj.naturalWidth * scale;
    const h = imgObj.naturalHeight * scale;
    
    canvas.width = w;
    canvas.height = h;
    setDimensions({ w, h });

    // Draw Image
    ctx.drawImage(imgObj, 0, 0, w, h);

    // Coordinate space mapping (original to canvas)
    const mapToCanvas = (pt: Point): Point => {
      return { x: pt.x * scale, y: pt.y * scale };
    };

    // Draw Path
    if (path && path.length > 0) {
      ctx.beginPath();
      const first = mapToCanvas(path[0]);
      ctx.moveTo(first.x, first.y);
      for (let i = 1; i < path.length; i++) {
        const p = mapToCanvas(path[i]);
        ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = '#3b82f6'; // Tailwind blue-500
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Draw Start Point
    if (startPt) {
      const p = mapToCanvas(startPt);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, 2 * Math.PI);
      ctx.fillStyle = '#22c55e'; // green-500
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Draw End Point
    if (endPt) {
      const p = mapToCanvas(endPt);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, 2 * Math.PI);
      ctx.fillStyle = '#ef4444'; // red-500
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

  }, [imgObj, startPt, endPt, path]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!imgObj || !canvasRef.current) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Map canvas coordinate back to original space
    const scaleX = imgObj.naturalWidth / dimensions.w;
    const scaleY = imgObj.naturalHeight / dimensions.h;

    const originalX = Math.round(x * scaleX);
    const originalY = Math.round(y * scaleY);

    const pt = { x: originalX, y: originalY };

    if (!startPt) {
      onSetStart(pt);
    } else if (!endPt) {
      onSetEnd(pt);
    }
  };

  return (
    <div ref={containerRef} className="w-full flex justify-center items-center rounded-xl overflow-hidden bg-slate-900 border border-slate-700 shadow-2xl relative">
      <canvas 
        ref={canvasRef} 
        onClick={handleCanvasClick}
        className="cursor-crosshair w-full h-auto max-h-[60vh] object-contain"
        style={{ width: dimensions.w || 'auto', height: dimensions.h || 'auto' }}
      />
      {!startPt && (
        <div className="absolute top-4 left-4 bg-slate-800/80 backdrop-blur px-3 py-1.5 rounded-md text-sm text-green-400 font-medium">
          Click to place Start Point
        </div>
      )}
      {startPt && !endPt && (
        <div className="absolute top-4 left-4 bg-slate-800/80 backdrop-blur px-3 py-1.5 rounded-md text-sm text-red-400 font-medium">
          Click to place End Point
        </div>
      )}
    </div>
  );
};

export default InteractiveCanvas;
