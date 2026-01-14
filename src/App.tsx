import { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { EmptyState } from './components/EmptyState';
import { RequestOverview } from './components/RequestOverview';
import { LatencyWaterfall } from './components/LatencyWaterfall';
import { SegmentDetailPanel } from './components/SegmentDetailPanel';
import { RequestSelector } from './components/RequestSelector';
import { Request, Segment } from './types';
import { processLatencyInput, ValidationError } from './engine';

// Import example data
import healthyRequestData from './data/examples/healthy-request.json';
import dbSlowRequestData from './data/examples/db-slow-request.json';
import multiServiceBottleneckData from './data/examples/multi-service-bottleneck.json';

export default function App() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [selectedSegment, setSelectedSegment] = useState<Segment | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [showInput, setShowInput] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load an example
  const loadExample = (exampleData: unknown) => {
    const result = processLatencyInput(exampleData);

    if (result.success) {
      const newRequest = result.data;
      setRequests(prev => [newRequest, ...prev].slice(0, 10)); // Keep last 10
      setSelectedRequest(newRequest);
      setSelectedSegment(null);
      setValidationErrors([]);
      setShowInput(false);
      setJsonInput('');
    } else {
      setValidationErrors(result.errors);
      setSelectedRequest(null);
    }
  };

  // Process JSON input
  const processJsonInput = (jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      const result = processLatencyInput(parsed);

      if (result.success) {
        const newRequest = result.data;
        setRequests(prev => [newRequest, ...prev].slice(0, 10));
        setSelectedRequest(newRequest);
        setSelectedSegment(null);
        setValidationErrors([]);
        setShowInput(false);
        setJsonInput('');
      } else {
        setValidationErrors(result.errors);
        setSelectedRequest(null);
      }
    } catch (error) {
      setValidationErrors([{
        field: 'json',
        message: `Invalid JSON: ${error instanceof Error ? error.message : 'Unknown error'}`
      }]);
      setSelectedRequest(null);
    }
  };

  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      processJsonInput(content);
    };
    reader.readAsText(file);

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ESC to close detail panel
      if (e.key === 'Escape' && selectedSegment) {
        setSelectedSegment(null);
        return;
      }

      // Arrow navigation for segments
      if (!selectedRequest || !selectedRequest.segments.length) return;

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();

        const currentIndex = selectedSegment
          ? selectedRequest.segments.findIndex(s => s.id === selectedSegment.id)
          : -1;

        let newIndex: number;
        if (e.key === 'ArrowLeft') {
          newIndex = currentIndex <= 0 ? selectedRequest.segments.length - 1 : currentIndex - 1;
        } else {
          newIndex = currentIndex >= selectedRequest.segments.length - 1 ? 0 : currentIndex + 1;
        }

        setSelectedSegment(selectedRequest.segments[newIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedRequest, selectedSegment]);

  return (
    <div className="min-h-screen bg-[#0f1117] text-gray-100 flex flex-col">
      <Header />

      <main className="flex-1 flex flex-col px-8 pb-8">
        {!selectedRequest ? (
          <EmptyState
            validationErrors={validationErrors}
            showInput={showInput}
            jsonInput={jsonInput}
            onToggleInput={() => setShowInput(!showInput)}
            onJsonInputChange={setJsonInput}
            onSubmitJson={() => processJsonInput(jsonInput)}
            onFileUpload={handleFileUpload}
            onLoadExample={loadExample}
            fileInputRef={fileInputRef}
            examples={{
              healthy: healthyRequestData,
              dbSlow: dbSlowRequestData,
              multiService: multiServiceBottleneckData
            }}
          />
        ) : (
          <>
            <RequestOverview request={selectedRequest} />
            <LatencyWaterfall
              segments={selectedRequest.segments}
              totalLatency={selectedRequest.totalLatency}
              selectedSegment={selectedSegment}
              onSegmentSelect={setSelectedSegment}
            />
            {selectedSegment && (
              <SegmentDetailPanel
                segment={selectedSegment}
                totalLatency={selectedRequest.totalLatency}
                onClose={() => setSelectedSegment(null)}
              />
            )}
          </>
        )}
      </main>

      <RequestSelector
        requests={requests}
        selectedRequest={selectedRequest}
        onSelectRequest={(request) => {
          setSelectedRequest(request);
          setSelectedSegment(null);
          setValidationErrors([]);
        }}
        onNewRequest={() => {
          setSelectedRequest(null);
          setSelectedSegment(null);
          setShowInput(true);
        }}
      />
    </div>
  );
}
