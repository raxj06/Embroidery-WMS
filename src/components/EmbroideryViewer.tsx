import React, { useRef, useEffect, useState } from 'react';
import { detectAndParse, EmbroideryDesign } from '../lib/embroidery-parser';

interface EmbroideryViewerProps {
  fileUrl?: string;
  fileBlob?: Blob;
  fileName?: string; // needed to detect format when using fileBlob
  onMetadataLoaded?: (metadata: EmbroideryDesign) => void;
  className?: string;
  isThumbnail?: boolean;
}

const EmbroideryViewer: React.FC<EmbroideryViewerProps> = ({
  fileUrl,
  fileBlob,
  fileName,
  onMetadataLoaded,
  className = "",
  isThumbnail = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [design, setDesign] = useState<EmbroideryDesign | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // View State for Zoom/Pan
  const [viewState, setViewState] = useState({ zoom: 1, panX: 0, panY: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const loadDesign = async () => {
      if (!fileUrl && !fileBlob) return;

      setLoading(true);
      setError(null);
      setDesign(null);

      try {
        let buffer: ArrayBuffer;
        let name: string = fileName || 'design.dst';

        if (fileBlob) {
          buffer = await fileBlob.arrayBuffer();
        } else if (fileUrl) {
          // Extract filename from URL to detect format
          const urlPath = fileUrl.split('?')[0]; // strip query params
          name = urlPath.split('/').pop() || 'design.dst';
          const response = await fetch(fileUrl);
          if (!response.ok) throw new Error(`HTTP ${response.status}: Could not fetch design file.`);
          buffer = await response.arrayBuffer();
        } else {
          return;
        }

        const parsed = detectAndParse(name, buffer);
        
        if (!parsed || !parsed.stitches || parsed.stitches.length === 0) {
          throw new Error('No stitch data found in file. The file may be empty or corrupted.');
        }

        setDesign(parsed);
        
        // Initial auto-fit
        if (parsed.stitches && parsed.stitches.length > 0 && canvasRef.current) {
          const canvas = canvasRef.current;
          const padding = 40;
          const availableWidth = canvas.width - padding * 2;
          const availableHeight = canvas.height - padding * 2;

          let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
          parsed.stitches.forEach(s => {
            if (s.type === 'stitch') {
              if (s.x < minX) minX = s.x;
              if (s.x > maxX) maxX = s.x;
              if (s.y < minY) minY = s.y;
              if (s.y > maxY) maxY = s.y;
            }
          });

          if (minX === Infinity) { // Fallback to all stitches if no 'stitch' type found
            parsed.stitches.forEach(s => {
              if (s.x < minX) minX = s.x;
              if (s.x > maxX) maxX = s.x;
              if (s.y < minY) minY = s.y;
              if (s.y > maxY) maxY = s.y;
            });
          }

          const dWidth = maxX - minX || 1;
          const dHeight = maxY - minY || 1;
          const initialZoom = Math.min(availableWidth / dWidth, availableHeight / dHeight);
          
          setViewState({
            zoom: initialZoom,
            panX: (canvas.width - dWidth * initialZoom) / 2 - minX * initialZoom,
            panY: (canvas.height - dHeight * initialZoom) / 2 - minY * initialZoom
          });
        }

        if (onMetadataLoaded) onMetadataLoaded(parsed);
      } catch (err: any) {
        console.error('EmbroideryViewer Error:', err);
        setError(err.message || 'Could not render this design file.');
      } finally {
        setLoading(false);
      }
    };

    loadDesign();
  }, [fileUrl, fileBlob, fileName]);

  useEffect(() => {
    if (!design || !canvasRef.current) return;
    if (!design.stitches || design.stitches.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(viewState.panX, viewState.panY);
    ctx.scale(viewState.zoom, viewState.zoom);

    ctx.lineWidth = 1 / viewState.zoom; // Keep line width constant visually
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const colors = ['#2E4057', '#DA667B', '#5B8E7D', '#F4A261', '#E76F51', '#264653', '#8338EC', '#FB5607'];
    let currentColorIdx = 0;
    ctx.strokeStyle = colors[0];
    ctx.beginPath();
    let isNewPath = true;

    design.stitches.forEach((stitch) => {
      if (stitch.type === 'stitch') {
        if (isNewPath) {
          ctx.moveTo(stitch.x, stitch.y);
          isNewPath = false;
        } else {
          ctx.lineTo(stitch.x, stitch.y);
        }
      } else if (stitch.type === 'jump') {
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(stitch.x, stitch.y);
        isNewPath = true;
      } else if (stitch.type === 'stop') {
        ctx.stroke();
        currentColorIdx = (currentColorIdx + 1) % colors.length;
        ctx.strokeStyle = colors[currentColorIdx];
        ctx.beginPath();
        ctx.moveTo(stitch.x, stitch.y);
        isNewPath = true;
      }
    });

    ctx.stroke();
    ctx.restore();
  }, [design, viewState]);

  const handleWheel = (e: React.WheelEvent) => {
    if (isThumbnail) return;
    e.preventDefault();
    const scaleFactor = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.1, Math.min(viewState.zoom * scaleFactor, 50));
    
    // Zoom toward mouse pointer
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Current point under mouse in design space
    const designX = (mouseX - viewState.panX) / viewState.zoom;
    const designY = (mouseY - viewState.panY) / viewState.zoom;

    setViewState(prev => ({
      zoom: newZoom,
      panX: mouseX - designX * newZoom,
      panY: mouseY - designY * newZoom
    }));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isThumbnail) return;
    setIsDragging(true);
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastMousePos.x;
    const dy = e.clientY - lastMousePos.y;
    
    setViewState(prev => ({
      ...prev,
      panX: prev.panX + dx,
      panY: prev.panY + dy
    }));
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => setIsDragging(false);

  const resetView = () => {
    if (!design || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const padding = 40;
    const availableWidth = canvas.width - padding * 2;
    const availableHeight = canvas.height - padding * 2;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    design.stitches.forEach(s => {
      if (s.type === 'stitch') {
        if (s.x < minX) minX = s.x;
        if (s.x > maxX) maxX = s.x;
        if (s.y < minY) minY = s.y;
        if (s.y > maxY) maxY = s.y;
      }
    });

    if (minX === Infinity) return;

    const dWidth = maxX - minX || 1;
    const dHeight = maxY - minY || 1;
    const initialZoom = Math.min(availableWidth / dWidth, availableHeight / dHeight);
    
    setViewState({
      zoom: initialZoom,
      panX: (canvas.width - dWidth * initialZoom) / 2 - minX * initialZoom,
      panY: (canvas.height - dHeight * initialZoom) / 2 - minY * initialZoom
    });
  };

  if (loading) {
    return (
      <div className={`flex flex-col items-center justify-center bg-slate-50 border border-slate-200 rounded-lg p-8 ${className}`}>
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[#2E4057] rounded-full animate-spin mb-4" />
        <p className="text-slate-400 text-sm">Rendering machine file...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex flex-col items-center justify-center bg-amber-50 border border-amber-200 rounded-lg p-8 gap-2 ${className}`}>
        <p className="text-amber-600 text-sm font-semibold">Could not render preview</p>
        <p className="text-amber-500 text-xs text-center max-w-xs">{error}</p>
        <p className="text-slate-400 text-xs mt-2">The file is still stored and can be downloaded.</p>
      </div>
    );
  }

  if (!design) {
    return (
      <div className={`flex items-center justify-center bg-slate-50 border border-dashed border-slate-200 rounded-lg ${className}`}>
        <p className="text-slate-300 italic text-sm">No design loaded</p>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className={`relative bg-white border border-slate-200 rounded-lg overflow-hidden flex items-center justify-center ${!isThumbnail ? 'cursor-move' : ''} ${className}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    >
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="max-w-full max-h-full object-contain pointer-events-none"
      />
      
      {/* Stats overlay */}
      {!isThumbnail && design && (
        <div className="absolute top-2 right-2 flex gap-2">
          <div className="bg-white/90 backdrop-blur-sm border border-slate-100 shadow-sm rounded-full px-3 py-1 text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
            {design.stitchCount.toLocaleString()} stitches &nbsp;·&nbsp; {design.colorChanges} colors
          </div>
        </div>
      )}

      {/* Control Bar */}
      {!isThumbnail && design && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md border border-slate-200 shadow-lg rounded-full px-4 py-2 flex items-center gap-4 animate-in fade-in slide-in-from-bottom-4">
          <button 
            onClick={() => setViewState(v => ({ ...v, zoom: v.zoom * 0.8 }))}
            className="p-1 hover:bg-slate-100 rounded-full transition-colors text-slate-600"
            title="Zoom Out"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" /></svg>
          </button>
          
          <span className="text-[10px] font-bold text-slate-400 w-12 text-center select-none uppercase tracking-tighter">
            {Math.round(viewState.zoom * 10)}%
          </span>

          <button 
            onClick={() => setViewState(v => ({ ...v, zoom: v.zoom * 1.2 }))}
            className="p-1 hover:bg-slate-100 rounded-full transition-colors text-slate-600"
            title="Zoom In"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          </button>

          <div className="w-[1px] h-4 bg-slate-200 mx-1" />

          <button 
            onClick={resetView}
            className="p-1 hover:bg-slate-100 rounded-full transition-colors text-slate-600"
            title="Reset View"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default EmbroideryViewer;
