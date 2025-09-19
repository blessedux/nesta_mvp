'use client';

import { useEffect, useState, useRef } from 'react';
import CanvasRenderer from './CanvasRenderer';
import { CanvasElement } from '@/lib/canvasUtils';

export default function CanvasDune() {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [elements, setElements] = useState<CanvasElement[]>([]);
  const particlesRef = useRef<CanvasElement[]>([]);

  // Initialize dimensions
  useEffect(() => {
    const updateDimensions = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Generate floating particles
  useEffect(() => {
    const generateParticles = () => {
      const newParticles: CanvasElement[] = [];
      const particleCount = 50;
      
      for (let i = 0; i < particleCount; i++) {
        newParticles.push({
          id: `particle-${i}`,
          x: Math.random() * dimensions.width * 12,
          y: Math.random() * dimensions.height * 12,
          width: 6,
          height: 6,
          type: 'particle',
          data: {
            size: Math.random() * 4 + 2,
            speed: Math.random() * 0.5 + 0.1,
            direction: Math.random() * Math.PI * 2,
          },
        });
      }
      
      particlesRef.current = newParticles;
      setElements(prev => [...prev.filter(el => el.type !== 'particle'), ...newParticles]);
    };

    if (dimensions.width > 0 && dimensions.height > 0) {
      generateParticles();
    }
  }, [dimensions]);

  // Animate particles
  useEffect(() => {
    const animateParticles = () => {
      setElements(prev => 
        prev.map(element => {
          if (element.type === 'particle') {
            const { speed, direction } = element.data;
            return {
              ...element,
              x: element.x + Math.cos(direction) * speed,
              y: element.y + Math.sin(direction) * speed,
              data: {
                ...element.data,
                direction: direction + 0.01,
              },
            };
          }
          return element;
        })
      );
    };

    const interval = setInterval(animateParticles, 16); // ~60fps
    return () => clearInterval(interval);
  }, []);

  const handleElementClick = (element: CanvasElement) => {
    console.log('Element clicked:', element);
  };

  const handleCanvasClick = (point: { x: number; y: number }) => {
    console.log('Canvas clicked at:', point);
  };

  if (dimensions.width === 0 || dimensions.height === 0) {
    return <div className="w-full h-full bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900" />;
  }

  return (
    <CanvasRenderer
      width={dimensions.width}
      height={dimensions.height}
      onElementClick={handleElementClick}
      onCanvasClick={handleCanvasClick}
    />
  );
}
