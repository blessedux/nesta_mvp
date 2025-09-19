'use client';

import { useAppStore } from '@/lib/store';
import CanvasDune from '@/components/CanvasDune';

export default function Home() {
  const { graphData } = useAppStore();

  return (
    <div className="w-full h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <CanvasDune />
    </div>
  );
}
