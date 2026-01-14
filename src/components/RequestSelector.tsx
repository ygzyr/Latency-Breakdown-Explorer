import { Request } from '../types';
import { Plus } from 'lucide-react';

interface RequestSelectorProps {
  requests: Request[];
  selectedRequest: Request | null;
  onSelectRequest: (request: Request) => void;
  onNewRequest: () => void;
}

export function RequestSelector({
  requests,
  selectedRequest,
  onSelectRequest,
  onNewRequest
}: RequestSelectorProps) {
  const statusConfig = {
    ok: { color: 'bg-emerald-500' },
    slow: { color: 'bg-amber-500' },
    critical: { color: 'bg-red-500' }
  };

  return (
    <div className="border-t border-gray-800/50 bg-[#0a0b0f]">
      <div className="px-8 py-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs text-gray-500">Recent Requests</div>
          <button
            onClick={onNewRequest}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-500 rounded transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {requests.length === 0 ? (
            <div className="text-xs text-gray-600 py-2">
              No requests analyzed yet. Load an example to get started.
            </div>
          ) : (
            requests.map((request) => {
              const isSelected = selectedRequest?.id === request.id;
              const config = statusConfig[request.status];

              return (
                <button
                  key={request.id}
                  onClick={() => onSelectRequest(request)}
                  className={`
                    flex-shrink-0 px-4 py-3 rounded border transition-all
                    ${isSelected
                      ? 'bg-gray-800/50 border-gray-700 ring-1 ring-blue-500/50'
                      : 'bg-[#13151d] border-gray-800/50 hover:border-gray-700 hover:bg-gray-800/30'
                    }
                  `}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-1.5 h-1.5 rounded-full mt-1.5 ${config.color}`}></div>
                    <div className="text-left">
                      <div className={`text-xs font-mono mb-1 ${isSelected ? 'text-gray-200' : 'text-gray-400'}`}>
                        {request.route}
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className={`font-mono tabular-nums ${isSelected ? 'text-gray-300' : 'text-gray-500'}`}>
                          {request.totalLatency}ms
                        </span>
                        <span className="text-gray-700">·</span>
                        <span className="text-gray-600 font-mono text-[10px]">
                          {request.traceId.slice(0, 12)}...
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
