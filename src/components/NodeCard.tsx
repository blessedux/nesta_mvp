'use client';

import { useState } from 'react';
import { Node } from '@/lib/types';
import { useAppStore } from '@/lib/store';

interface NodeCardProps {
  node: Node;
  position: { x: number; y: number };
  onClose: () => void;
}

export default function NodeCard({ node, position, onClose }: NodeCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { updateNode } = useAppStore();

  const handleExpand = () => {
    setIsExpanded(!isExpanded);
    updateNode(node.id, { isExpanded: !isExpanded });
  };

  const handlePromoteToRoot = () => {
    // Reset depth and update node
    updateNode(node.id, { depth: 0, isExpanded: true });
    onClose();
  };

  const handleRelatedTermClick = (term: string) => {
    // This will be connected to the expand API later
    console.log('Expand related term:', term);
  };

  return (
    <div
      className="absolute z-50 bg-black/90 backdrop-blur-md border border-white/20 rounded-lg shadow-2xl max-w-sm"
      style={{
        left: Math.min(position.x, window.innerWidth - 320),
        top: Math.min(position.y, window.innerHeight - 400),
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center space-x-2">
          <div
            className={`w-3 h-3 rounded-full ${
              node.state === 'ghost'
                ? 'bg-purple-400/50'
                : node.state === 'solid'
                ? 'bg-purple-500'
                : 'bg-purple-600'
            }`}
          />
          <h3 className="text-lg font-semibold text-white">{node.label}</h3>
        </div>
        <button
          onClick={onClose}
          className="text-white/60 hover:text-white transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Summary */}
        <div>
          <h4 className="text-sm font-medium text-purple-300 mb-2">Summary</h4>
          <p className="text-sm text-white/80 leading-relaxed">{node.summary}</p>
        </div>

        {/* Depth indicator */}
        <div className="flex items-center space-x-2">
          <span className="text-xs text-white/60">Depth:</span>
          <div className="flex space-x-1">
            {Array.from({ length: 5 }, (_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full ${
                  i < node.depth ? 'bg-purple-500' : 'bg-white/20'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Related Terms */}
        {node.relatedTerms.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-purple-300 mb-2">
              Related Terms ({node.relatedTerms.length})
            </h4>
            <div className="flex flex-wrap gap-2">
              {node.relatedTerms.slice(0, isExpanded ? node.relatedTerms.length : 3).map((term, index) => (
                <button
                  key={index}
                  onClick={() => handleRelatedTermClick(term)}
                  className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white/80 text-xs rounded transition-colors"
                >
                  {term}
                </button>
              ))}
              {node.relatedTerms.length > 3 && (
                <button
                  onClick={handleExpand}
                  className="px-2 py-1 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-xs rounded transition-colors"
                >
                  {isExpanded ? 'Show Less' : `+${node.relatedTerms.length - 3} More`}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Reference Links */}
        {node.referenceLinks.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-purple-300 mb-2">
              References ({node.referenceLinks.length})
            </h4>
            <div className="space-y-2">
              {node.referenceLinks.map((link, index) => (
                <a
                  key={index}
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-xs text-blue-400 hover:text-blue-300 truncate transition-colors"
                >
                  {link}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Visualization Properties */}
        <div className="pt-2 border-t border-white/10">
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-white/60">Weight:</span>
              <div className="w-full bg-white/20 rounded-full h-1 mt-1">
                <div
                  className="bg-purple-500 h-1 rounded-full transition-all duration-300"
                  style={{ width: `${node.nodeWeight * 100}%` }}
                />
              </div>
            </div>
            <div>
              <span className="text-white/60">Strength:</span>
              <div className="w-full bg-white/20 rounded-full h-1 mt-1">
                <div
                  className="bg-purple-500 h-1 rounded-full transition-all duration-300"
                  style={{ width: `${node.linkStrength * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between p-4 border-t border-white/10">
        <button
          onClick={handlePromoteToRoot}
          className="px-3 py-1 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-xs rounded transition-colors"
        >
          Promote to Root
        </button>
        <div className="text-xs text-white/40">
          {node.state === 'ghost' ? 'Tentative' : node.state === 'solid' ? 'Confirmed' : 'Reinforced'}
        </div>
      </div>
    </div>
  );
}
