import { Upload, FileJson, Zap } from 'lucide-react';
import { ValidationError } from '../engine';

interface EmptyStateProps {
  validationErrors: ValidationError[];
  showInput: boolean;
  jsonInput: string;
  onToggleInput: () => void;
  onJsonInputChange: (value: string) => void;
  onSubmitJson: () => void;
  onFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onLoadExample: (exampleData: unknown) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  examples: {
    healthy: unknown;
    dbSlow: unknown;
    multiService: unknown;
  };
}

export function EmptyState({
  validationErrors,
  showInput,
  jsonInput,
  onToggleInput,
  onJsonInputChange,
  onSubmitJson,
  onFileUpload,
  onLoadExample,
  fileInputRef,
  examples
}: EmptyStateProps) {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center max-w-2xl w-full px-4">
        {/* Icon */}
        <div className="text-gray-400 mb-6">
          <svg
            className="w-16 h-16 mx-auto mb-4 opacity-40"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
        </div>

        {/* Validation Errors */}
        {validationErrors.length > 0 && (
          <div className="mb-6 bg-red-500/10 border border-red-500/30 rounded-lg p-4">
            <div className="text-sm font-medium text-red-400 mb-2">
              Validation Failed
            </div>
            <div className="space-y-1">
              {validationErrors.map((error, index) => (
                <div key={index} className="text-xs text-red-300 text-left">
                  <span className="font-mono text-red-400">{error.field}</span>: {error.message}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Instructions */}
        {!showInput && validationErrors.length === 0 && (
          <p className="text-gray-400 text-sm leading-relaxed mb-8">
            Load an example scenario or provide your own latency data to visualize request breakdown
          </p>
        )}

        {/* JSON Input Area */}
        {showInput && (
          <div className="mb-6">
            <textarea
              value={jsonInput}
              onChange={(e) => onJsonInputChange(e.target.value)}
              placeholder='Paste your JSON here...'
              className="w-full h-64 bg-[#13151d] border border-gray-800/50 rounded-lg p-4 text-sm font-mono text-gray-300 resize-none focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-gray-700"
            />
            <div className="flex gap-3 mt-3">
              <button
                onClick={onSubmitJson}
                disabled={!jsonInput.trim()}
                className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 disabled:text-gray-600 disabled:cursor-not-allowed rounded text-sm font-medium transition-colors"
              >
                Process JSON
              </button>
              <button
                onClick={onToggleInput}
                className="px-4 py-2.5 bg-gray-800 hover:bg-gray-700 rounded text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {!showInput && (
          <div className="space-y-4">
            {/* Example Scenarios */}
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => onLoadExample(examples.healthy)}
                className="flex flex-col items-center gap-2 p-4 bg-[#13151d] hover:bg-gray-800/50 border border-gray-800/50 hover:border-gray-700 rounded-lg transition-all group"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                  <Zap className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-300">Healthy Request</div>
                  <div className="text-xs text-gray-600 mt-0.5">156ms</div>
                </div>
              </button>

              <button
                onClick={() => onLoadExample(examples.dbSlow)}
                className="flex flex-col items-center gap-2 p-4 bg-[#13151d] hover:bg-gray-800/50 border border-gray-800/50 hover:border-gray-700 rounded-lg transition-all group"
              >
                <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center group-hover:bg-amber-500/20 transition-colors">
                  <Zap className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-300">DB Bottleneck</div>
                  <div className="text-xs text-gray-600 mt-0.5">1247ms</div>
                </div>
              </button>

              <button
                onClick={() => onLoadExample(examples.multiService)}
                className="flex flex-col items-center gap-2 p-4 bg-[#13151d] hover:bg-gray-800/50 border border-gray-800/50 hover:border-gray-700 rounded-lg transition-all group"
              >
                <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center group-hover:bg-red-500/20 transition-colors">
                  <Zap className="w-4 h-4 text-red-400" />
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-300">Multi-Service</div>
                  <div className="text-xs text-gray-600 mt-0.5">2670ms</div>
                </div>
              </button>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-800"></div>
              <span className="text-xs text-gray-600">OR</span>
              <div className="flex-1 h-px bg-gray-800"></div>
            </div>

            {/* Input Methods */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={onToggleInput}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-[#13151d] hover:bg-gray-800/50 border border-gray-800/50 hover:border-gray-700 rounded-lg transition-all text-sm"
              >
                <FileJson className="w-4 h-4 text-blue-400" />
                <span>Paste JSON</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-[#13151d] hover:bg-gray-800/50 border border-gray-800/50 hover:border-gray-700 rounded-lg transition-all text-sm"
              >
                <Upload className="w-4 h-4 text-purple-400" />
                <span>Upload File</span>
              </button>
            </div>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={onFileUpload}
              className="hidden"
            />
          </div>
        )}
      </div>
    </div>
  );
}
