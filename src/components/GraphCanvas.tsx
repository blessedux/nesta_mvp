'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { useAppStore } from '@/lib/store';
import { Node, Edge } from '@/lib/types';

export default function GraphCanvas() {
  const svgRef = useRef<SVGSVGElement>(null);
  const simulationRef = useRef<d3.Simulation<Node, Edge> | null>(null);
  const { graphData, selectNode } = useAppStore();

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    // Clear previous simulation
    if (simulationRef.current) {
      simulationRef.current.stop();
    }

    // Set up SVG dimensions
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    svg.setAttribute('width', width.toString());
    svg.setAttribute('height', height.toString());

    // Create force simulation
    const simulation = d3.forceSimulation<Node>(graphData.nodes)
      .force('link', d3.forceLink<Node, Edge>(graphData.edges)
        .id((d: Node) => d.id)
        .distance(100)
        .strength(0.1)
      )
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(30));

    simulationRef.current = simulation;

    // Create SVG elements
    const container = d3.select(svg);
    container.selectAll('*').remove(); // Clear previous content

    // Create groups for edges and nodes
    const linkGroup = container.append('g').attr('class', 'links');
    const nodeGroup = container.append('g').attr('class', 'nodes');

    // Create edges
    const links = linkGroup
      .selectAll('line')
      .data(graphData.edges)
      .enter()
      .append('line')
      .attr('stroke', '#a855f7')
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', (d: Edge) => Math.max(1, d.strength * 3));

    // Create nodes
    const nodes = nodeGroup
      .selectAll('g')
      .data(graphData.nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .style('cursor', 'pointer')
      .call(d3.drag<SVGGElement, Node>()
        .on('start', (event: any, d: Node) => {
          if (!event.active && simulation) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on('drag', (event: any, d: Node) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on('end', (event: any, d: Node) => {
          if (!event.active && simulation) simulation.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        })
      )
      .on('click', (event: any, d: Node) => {
        event.stopPropagation();
        selectNode(d.id);
      });

    // Add circles to nodes
    nodes.append('circle')
      .attr('r', (d: Node) => {
        if (d.state === 'ghost') return 8;
        if (d.state === 'solid') return 12;
        return 16; // reinforced
      })
      .attr('fill', '#a855f7')
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 2)
      .attr('opacity', (d: Node) => {
        if (d.state === 'ghost') return 0.3;
        if (d.state === 'solid') return 0.8;
        return 1;
      })
      .style('filter', (d: Node) => d.state === 'ghost' ? 'blur(2px)' : 'none');

    // Add labels to nodes
    nodes.append('text')
      .text((d: Node) => d.label)
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', '#ffffff')
      .attr('font-size', '12px')
      .attr('font-family', 'Inter, sans-serif')
      .attr('opacity', (d: Node) => d.state === 'ghost' ? 0 : 1);

    // Update positions on simulation tick
    simulation.on('tick', () => {
      links
        .attr('x1', (d: any) => d.source.x || 0)
        .attr('y1', (d: any) => d.source.y || 0)
        .attr('x2', (d: any) => d.target.x || 0)
        .attr('y2', (d: any) => d.target.y || 0);

      nodes
        .attr('transform', (d: Node) => `translate(${d.x || 0},${d.y || 0})`);
    });

    // Handle window resize
    const handleResize = () => {
      const newWidth = window.innerWidth;
      const newHeight = window.innerHeight;
      
      svg.setAttribute('width', newWidth.toString());
      svg.setAttribute('height', newHeight.toString());
      
      simulation.force('center', d3.forceCenter(newWidth / 2, newHeight / 2));
      simulation.alpha(0.3).restart();
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (simulationRef.current) {
        simulationRef.current.stop();
      }
    };
  }, [graphData, selectNode]);

  return (
    <svg
      ref={svgRef}
      className="absolute inset-0 w-full h-full"
      style={{ background: 'transparent' }}
    />
  );
}
