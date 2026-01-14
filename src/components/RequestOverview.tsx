import { Request } from '../types';
import { Copy, Check, FileDown } from 'lucide-react';
import { useState } from 'react';
import { downloadMarkdownReport } from '../utils/markdownExport';

interface RequestOverviewProps {
  request: Request;
}

export function RequestOverview({ request }: RequestOverviewProps) {
  const [copied, setCopied] = useState(false);

  const statusConfig = {
    ok: { label: 'OK', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
    slow: { label: 'Slow', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
    critical: { label: 'Critical', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' }
  };

  const config = statusConfig[request.status];

  const copyTraceId = async () => {
    try {
      await navigator.clipboard.writeText(request.traceId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleExport = () => {
    downloadMarkdownReport(request);
  };

  return (
    <div className="mt-8 mb-8">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <code className="text-base text-gray-200 font-mono">
              {request.route}
            </code>
            <span className={`px-2 py-0.5 text-xs rounded border ${config.bg} ${config.color} ${config.border}`}>
              {config.label}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <code className="text-xs text-gray-500 font-mono">
              {request.traceId}
            </code>
            <button
              onClick={copyTraceId}
              className="p-1 hover:bg-gray-800 rounded transition-colors text-gray-500 hover:text-gray-300"
              aria-label="Copy trace ID"
              title="Copy trace ID"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              onClick={handleExport}
              className="p-1 hover:bg-gray-800 rounded transition-colors text-gray-500 hover:text-gray-300"
              aria-label="Export report"
              title="Export markdown report"
            >
              <FileDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="text-right">
          <div className="text-4xl font-light text-gray-100 tabular-nums">
            {request.totalLatency}<span className="text-2xl text-gray-500 ml-1">ms</span>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            total latency
          </div>
        </div>
      </div>
    </div>
  );
}
