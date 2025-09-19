// Canvas utilities inspired by Excalidraw's architecture

export interface Viewport {
  x: number;
  y: number;
  zoom: number;
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface CanvasElement {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'node' | 'edge' | 'particle';
  data: any;
}

// Viewport utilities
export function getViewportBounds(viewport: Viewport): Bounds {
  const { x, y, zoom, width, height } = viewport;
  
  return {
    minX: -x / zoom,
    minY: -y / zoom,
    maxX: (-x + width) / zoom,
    maxY: (-y + height) / zoom,
  };
}

export function isElementInViewport(element: CanvasElement, viewport: Viewport): boolean {
  const bounds = getViewportBounds(viewport);
  
  return !(
    element.x + element.width < bounds.minX ||
    element.x > bounds.maxX ||
    element.y + element.height < bounds.minY ||
    element.y > bounds.maxY
  );
}

// Coordinate transformation utilities
export function screenToCanvas(screenPoint: Point, viewport: Viewport): Point {
  return {
    x: (screenPoint.x - viewport.x) / viewport.zoom,
    y: (screenPoint.y - viewport.y) / viewport.zoom,
  };
}

export function canvasToScreen(canvasPoint: Point, viewport: Viewport): Point {
  return {
    x: canvasPoint.x * viewport.zoom + viewport.x,
    y: canvasPoint.y * viewport.zoom + viewport.y,
  };
}

// Hit testing utilities
export function isPointInElement(point: Point, element: CanvasElement): boolean {
  return (
    point.x >= element.x &&
    point.x <= element.x + element.width &&
    point.y >= element.y &&
    point.y <= element.y + element.height
  );
}

// Spatial indexing for efficient queries
export class SpatialIndex {
  private grid: Map<string, Set<string>> = new Map();
  private cellSize: number;
  private elements: Map<string, CanvasElement> = new Map();

  constructor(cellSize: number = 100) {
    this.cellSize = cellSize;
  }

  private getCellKey(x: number, y: number): string {
    const cellX = Math.floor(x / this.cellSize);
    const cellY = Math.floor(y / this.cellSize);
    return `${cellX},${cellY}`;
  }

  addElement(element: CanvasElement): void {
    this.elements.set(element.id, element);
    
    const startX = Math.floor(element.x / this.cellSize);
    const endX = Math.floor((element.x + element.width) / this.cellSize);
    const startY = Math.floor(element.y / this.cellSize);
    const endY = Math.floor((element.y + element.height) / this.cellSize);

    for (let x = startX; x <= endX; x++) {
      for (let y = startY; y <= endY; y++) {
        const key = `${x},${y}`;
        if (!this.grid.has(key)) {
          this.grid.set(key, new Set());
        }
        this.grid.get(key)!.add(element.id);
      }
    }
  }

  removeElement(elementId: string): void {
    const element = this.elements.get(elementId);
    if (!element) return;

    this.elements.delete(elementId);
    
    const startX = Math.floor(element.x / this.cellSize);
    const endX = Math.floor((element.x + element.width) / this.cellSize);
    const startY = Math.floor(element.y / this.cellSize);
    const endY = Math.floor((element.y + element.height) / this.cellSize);

    for (let x = startX; x <= endX; x++) {
      for (let y = startY; y <= endY; y++) {
        const key = `${x},${y}`;
        const cell = this.grid.get(key);
        if (cell) {
          cell.delete(elementId);
          if (cell.size === 0) {
            this.grid.delete(key);
          }
        }
      }
    }
  }

  getElementsInBounds(bounds: Bounds): CanvasElement[] {
    const elements = new Set<string>();
    
    const startX = Math.floor(bounds.minX / this.cellSize);
    const endX = Math.floor(bounds.maxX / this.cellSize);
    const startY = Math.floor(bounds.minY / this.cellSize);
    const endY = Math.floor(bounds.maxY / this.cellSize);

    for (let x = startX; x <= endX; x++) {
      for (let y = startY; y <= endY; y++) {
        const key = `${x},${y}`;
        const cell = this.grid.get(key);
        if (cell) {
          cell.forEach(id => elements.add(id));
        }
      }
    }

    return Array.from(elements)
      .map(id => this.elements.get(id))
      .filter((element): element is CanvasElement => element !== undefined);
  }

  getElementAt(point: Point): CanvasElement | null {
    const key = this.getCellKey(point.x, point.y);
    const cell = this.grid.get(key);
    
    if (!cell) return null;

    // Check elements in the cell for precise hit testing
    for (const elementId of cell) {
      const element = this.elements.get(elementId);
      if (element && isPointInElement(point, element)) {
        return element;
      }
    }

    return null;
  }

  clear(): void {
    this.grid.clear();
    this.elements.clear();
  }
}

// Rendering optimization utilities
export function shouldRenderElement(element: CanvasElement, viewport: Viewport): boolean {
  // Skip rendering if element is too small to be visible
  const scaledWidth = element.width * viewport.zoom;
  const scaledHeight = element.height * viewport.zoom;
  
  if (scaledWidth < 1 || scaledHeight < 1) {
    return false;
  }

  return isElementInViewport(element, viewport);
}

// Animation utilities
export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor;
}
