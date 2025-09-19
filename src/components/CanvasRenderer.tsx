'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { Viewport, CanvasElement, SpatialIndex, getViewportBounds, shouldRenderElement, screenToCanvas, canvasToScreen } from '@/lib/canvasUtils';

interface CanvasRendererProps {
  width: number;
  height: number;
  onElementClick?: (element: CanvasElement) => void;
  onCanvasClick?: (point: { x: number; y: number }) => void;
}

export default function CanvasRenderer({ 
  width, 
  height, 
  onElementClick, 
  onCanvasClick 
}: CanvasRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const spatialIndexRef = useRef<SpatialIndex>(new SpatialIndex(100));
  const animationRef = useRef<number | undefined>(undefined);
  const lastRenderTimeRef = useRef<number>(0);
  
  const [viewport, setViewport] = useState<Viewport>({
    x: 0,
    y: 0,
    zoom: 1,
    width,
    height,
  });

  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set up high DPI canvas
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    // Set up canvas styles
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
  }, [width, height]);

  // Update spatial index when elements change
  useEffect(() => {
    const spatialIndex = spatialIndexRef.current;
    spatialIndex.clear();
    elements.forEach(element => spatialIndex.addElement(element));
  }, [elements]);

  // Render function with viewport culling
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const now = performance.now();
    const deltaTime = now - lastRenderTimeRef.current;
    lastRenderTimeRef.current = now;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw background gradient
    drawBackground(ctx, width, height, now);

    // Get viewport bounds for culling
    const viewportBounds = getViewportBounds(viewport);
    const visibleElements = spatialIndexRef.current.getElementsInBounds(viewportBounds);

    // Render only visible elements
    visibleElements.forEach(element => {
      if (shouldRenderElement(element, viewport)) {
        renderElement(ctx, element, viewport, now);
      }
    });

    // Draw grid if zoomed in enough
    if (viewport.zoom > 0.5) {
      drawGrid(ctx, viewport, width, height);
    }

    // Draw center point
    drawCenterPoint(ctx, viewport, width, height, now);

    // Continue animation
    animationRef.current = requestAnimationFrame(render);
  }, [viewport, elements, width, height]);

  // Start/stop animation
  useEffect(() => {
    animationRef.current = requestAnimationFrame(render);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [render]);

  // Background rendering
  const drawBackground = (ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => {
    const gradient = ctx.createRadialGradient(
      width / 2,
      height / 2,
      0,
      width / 2,
      height / 2,
      Math.max(width, height) / 2
    );

    // Animate gradient colors
    const hue = (time * 0.01) % 360;
    gradient.addColorStop(0, `hsl(${hue}, 70%, 20%)`);
    gradient.addColorStop(0.3, `hsl(${(hue + 30) % 360}, 60%, 25%)`);
    gradient.addColorStop(0.6, `hsl(${(hue + 60) % 360}, 50%, 15%)`);
    gradient.addColorStop(1, `hsl(${(hue + 90) % 360}, 40%, 10%)`);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  };

  // Grid rendering
  const drawGrid = (ctx: CanvasRenderingContext2D, viewport: Viewport, width: number, height: number) => {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;

    const gridSize = 100;
    const bounds = getViewportBounds(viewport);
    
    const startX = Math.floor(bounds.minX / gridSize) * gridSize;
    const endX = Math.ceil(bounds.maxX / gridSize) * gridSize;
    const startY = Math.floor(bounds.minY / gridSize) * gridSize;
    const endY = Math.ceil(bounds.maxY / gridSize) * gridSize;

    // Vertical lines
    for (let x = startX; x <= endX; x += gridSize) {
      const screenX = x * viewport.zoom + viewport.x;
      ctx.beginPath();
      ctx.moveTo(screenX, 0);
      ctx.lineTo(screenX, height);
      ctx.stroke();
    }

    // Horizontal lines
    for (let y = startY; y <= endY; y += gridSize) {
      const screenY = y * viewport.zoom + viewport.y;
      ctx.beginPath();
      ctx.moveTo(0, screenY);
      ctx.lineTo(width, screenY);
      ctx.stroke();
    }

    ctx.restore();
  };

  // Center point rendering
  const drawCenterPoint = (ctx: CanvasRenderingContext2D, viewport: Viewport, width: number, height: number, time: number) => {
    const centerX = width / 2;
    const centerY = height / 2;
    
    ctx.save();
    
    const pulse = Math.sin(time * 0.002) * 0.3 + 0.7;
    const size = 20 * pulse;
    
    ctx.fillStyle = `rgba(168, 85, 247, ${0.3 * pulse})`;
    ctx.beginPath();
    ctx.arc(centerX, centerY, size, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = `rgba(168, 85, 247, ${0.6 * pulse})`;
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.restore();
  };

  // Element rendering
  const renderElement = (ctx: CanvasRenderingContext2D, element: CanvasElement, viewport: Viewport, time: number) => {
    const screenPos = canvasToScreen({ x: element.x, y: element.y }, viewport);
    
    ctx.save();
    ctx.translate(screenPos.x, screenPos.y);
    ctx.scale(viewport.zoom, viewport.zoom);

    switch (element.type) {
      case 'node':
        renderNode(ctx, element, time);
        break;
      case 'edge':
        renderEdge(ctx, element, time);
        break;
      case 'particle':
        renderParticle(ctx, element, time);
        break;
    }

    ctx.restore();
  };

  const renderNode = (ctx: CanvasRenderingContext2D, element: CanvasElement, time: number) => {
    const { data } = element;
    const size = data.size || 20;
    const pulse = Math.sin(time * 0.001 + element.id.charCodeAt(0)) * 0.2 + 0.8;
    
    ctx.fillStyle = `rgba(168, 85, 247, ${0.8 * pulse})`;
    ctx.beginPath();
    ctx.arc(0, 0, size * pulse, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  const renderEdge = (ctx: CanvasRenderingContext2D, element: CanvasElement, time: number) => {
    const { data } = element;
    if (!data.target) return;

    ctx.strokeStyle = `rgba(168, 85, 247, ${data.opacity || 0.6})`;
    ctx.lineWidth = data.width || 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(data.target.x - element.x, data.target.y - element.y);
    ctx.stroke();
  };

  const renderParticle = (ctx: CanvasRenderingContext2D, element: CanvasElement, time: number) => {
    const { data } = element;
    const size = data.size || 3;
    const opacity = Math.sin(time * 0.001 + element.id.charCodeAt(0)) * 0.3 + 0.4;
    
    ctx.fillStyle = `rgba(168, 85, 247, ${opacity})`;
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();
  };

  // Mouse event handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const point = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };

    const canvasPoint = screenToCanvas(point, viewport);
    const element = spatialIndexRef.current.getElementAt(canvasPoint);

    if (element) {
      onElementClick?.(element);
    } else {
      onCanvasClick?.(canvasPoint);
    }

    setIsDragging(true);
    setDragStart(point);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const deltaX = e.clientX - rect.left - dragStart.x;
    const deltaY = e.clientY - rect.top - dragStart.y;

    setViewport(prev => ({
      ...prev,
      x: prev.x + deltaX,
      y: prev.y + deltaY,
    }));

    setDragStart({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.1, Math.min(3, viewport.zoom * zoomFactor));
    
    // Zoom towards mouse position
    const zoomRatio = newZoom / viewport.zoom;
    const newX = mouseX - (mouseX - viewport.x) * zoomRatio;
    const newY = mouseY - (mouseY - viewport.y) * zoomRatio;

    setViewport(prev => ({
      ...prev,
      x: newX,
      y: newY,
      zoom: newZoom,
    }));
  };

  // Public methods for external control
  const addElement = (element: CanvasElement) => {
    setElements(prev => [...prev, element]);
  };

  const removeElement = (elementId: string) => {
    setElements(prev => prev.filter(el => el.id !== elementId));
  };

  const updateViewport = (newViewport: Partial<Viewport>) => {
    setViewport(prev => ({ ...prev, ...newViewport }));
  };

  return (
    <div 
      ref={containerRef}
      className="w-full h-full overflow-hidden relative focus:outline-none"
      style={{ background: 'transparent' }}
      tabIndex={0}
    >
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0"
        style={{ 
          background: 'transparent',
          cursor: isDragging ? 'grabbing' : 'grab'
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      />
    </div>
  );
}
