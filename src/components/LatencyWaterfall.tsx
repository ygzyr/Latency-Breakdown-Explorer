import { Segment } from '../types';
import { calculatePercentage, isSignificantPercentage } from '../engine/latencyCalculator';

interface LatencyWaterfallProps {
  segments: Segment[];
  totalLatency: number;
  selectedSegment: Segment | null;
  onSegmentSelect: (segment: Segment) => void;
}

export function LatencyWaterfall({
  segments,
  totalLatency,
  selectedSegment,
  onSegmentSelect
}: LatencyWaterfallProps) {
  const getSegmentColor = (type: string, isSelected: boolean) => {
    if (isSelected) {
      return 'bg-blue-500 border-blue-400';
    }
    switch (type) {
      case 'critical':
        return 'bg-red-500/80 border-red-400/50 hover:bg-red-500';
      case 'slow':
        return 'bg-amber-500/80 border-amber-400/50 hover:bg-amber-500';
      default:
        return 'bg-gray-600/80 border-gray-500/50 hover:bg-gray-600';
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-center py-12">
      {/* Timeline Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
          <span>0ms</span>
          <span>{totalLatency}ms</span>
        </div>
        <div className="h-px bg-gray-800"></div>
      </div>

      {/* Main Waterfall Visualization */}
      <div className="bg-[#13151d] rounded-lg p-8 border border-gray-800/50">
        <div className="space-y-6">
          {/* Flow visualization */}
          <div className="flex items-center gap-0.5">
            {segments.map((segment, index) => {
              const widthPercentage = (segment.duration / totalLatency) * 100;
              const contributionPercentage = calculatePercentage(segment.duration, totalLatency);
              const showPercentage = isSignificantPercentage(contributionPercentage);
              const isSelected = selectedSegment?.id === segment.id;

              return (
                <button
                  key={segment.id}
                  onClick={() => onSegmentSelect(segment)}
                  title={`${segment.duration}ms (${contributionPercentage}% of total latency)`}
                  className={`
                    relative h-20 border-2 rounded transition-all
                    ${getSegmentColor(segment.type, isSelected)}
                    ${isSelected ? 'z-10 scale-105' : 'hover:scale-[1.02] hover:z-10'}
                    group cursor-pointer
                  `}
                  style={{ width: `${widthPercentage}%` }}
                >
                  {/* Content visible on larger segments */}
                  {widthPercentage > 8 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center px-2">
                      <div className="text-xs font-medium text-white truncate max-w-full">
                        {segment.service}
                      </div>
                      <div className="text-xs text-white/80 font-mono tabular-nums mt-0.5">
                        {segment.duration}ms
                      </div>
                      {showPercentage && (
                        <div className="text-xs text-white/60 font-mono tabular-nums mt-0.5">
                          {contributionPercentage}%
                        </div>
                      )}
                    </div>
                  )}

                  {/* Hover tooltip for smaller segments */}
                  {widthPercentage <= 8 && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                      <div className="bg-gray-900 border border-gray-700 rounded px-3 py-2 text-xs whitespace-nowrap">
                        <div className="font-medium text-white">{segment.service}</div>
                        <div className="text-gray-400 font-mono mt-1">
                          {segment.duration}ms ({contributionPercentage}%)
                        </div>
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-6 pt-4 border-t border-gray-800/50">
            {segments.map((segment, index) => {
              const contributionPercentage = calculatePercentage(segment.duration, totalLatency);

              return (
                <button
                  key={segment.id}
                  onClick={() => onSegmentSelect(segment)}
                  className={`
                    flex items-center gap-2 text-xs transition-colors
                    ${selectedSegment?.id === segment.id ? 'text-blue-400' : 'text-gray-400 hover:text-gray-300'}
                  `}
                >
                  <div
                    className={`
                      w-3 h-3 rounded-sm border
                      ${selectedSegment?.id === segment.id
                        ? 'bg-blue-500 border-blue-400'
                        : getSegmentColor(segment.type, false)
                      }
                    `}
                  ></div>
                  <span className="font-medium">{segment.service}</span>
                  <span className="text-gray-600">·</span>
                  <span className="font-mono tabular-nums">{segment.duration}ms</span>
                  <span className="text-gray-600">·</span>
                  <span className="font-mono tabular-nums text-gray-500">{contributionPercentage}%</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Timeline Footer */}
      <div className="mt-6">
        <div className="h-px bg-gray-800"></div>
        <div className="flex items-center justify-center text-xs text-gray-600 mt-2">
          Time flows left to right
        </div>
      </div>
    </div>
  );
}
