import { Segment } from '../types';
import { X } from 'lucide-react';

interface SegmentDetailPanelProps {
  segment: Segment;
  totalLatency: number;
  onClose: () => void;
}

export function SegmentDetailPanel({ segment, totalLatency, onClose }: SegmentDetailPanelProps) {
  const detailLabels: Record<string, string> = {
    network: 'Network',
    cpu: 'CPU',
    database: 'Database Wait',
    externalCall: 'External Call',
    processing: 'Processing'
  };

  const getDetailExplanation = (key: string): string => {
    const explanations: Record<string, string> = {
      network: 'Time spent in network transmission',
      cpu: 'CPU computation time',
      database: 'Database query execution time',
      externalCall: 'Time waiting for external services',
      processing: 'Internal processing time'
    };
    return explanations[key] || '';
  };

  const detailEntries = Object.entries(segment.details).filter(([_, value]) => value !== undefined);
  const percentageOfTotal = ((segment.duration / totalLatency) * 100).toFixed(1);

  return (
    <div className="mt-6 bg-[#13151d] border border-gray-800/50 rounded-lg p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-base font-medium text-gray-100">
            {segment.service}
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            {segment.duration}ms ({percentageOfTotal}% of total request latency)
          </p>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-800 rounded transition-colors text-gray-400 hover:text-gray-300"
          aria-label="Close details"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {detailEntries.map(([key, value]) => (
          <div
            key={key}
            className="bg-[#0f1117] rounded border border-gray-800/50 p-4"
          >
            <div className="flex items-baseline justify-between mb-1">
              <span className="text-xs text-gray-400">
                {detailLabels[key] || key}
              </span>
              <span className="text-lg font-mono tabular-nums text-gray-100">
                {value}<span className="text-xs text-gray-500 ml-1">ms</span>
              </span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              {getDetailExplanation(key)}
            </p>
          </div>
        ))}
      </div>

      {detailEntries.length === 0 && (
        <div className="text-center text-sm text-gray-500 py-4">
          No detailed breakdown available
        </div>
      )}
    </div>
  );
}
