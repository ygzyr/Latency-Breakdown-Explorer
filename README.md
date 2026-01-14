# Latency Breakdown Explorer

A production-grade developer tool for visualizing end-to-end request latency across distributed services.

## Features

- **Strict Input Validation**: Field-specific error messages with referential integrity checks
- **Three Example Scenarios**: Healthy, DB-dominated, and multi-service bottleneck requests
- **Multiple Input Methods**: Paste JSON, upload files, or load examples
- **Interactive Visualization**: Click segments to view detailed breakdowns
- **Percentage Overlays**: See each segment's contribution to total latency
- **Markdown Export**: One-click export of latency analysis reports
- **Keyboard Navigation**: ESC to close panels, arrow keys to navigate segments
- **Recent Requests**: Track and switch between last 10 analyzed requests
- **Deterministic Engine**: Same input always produces same output
- **Copy to Clipboard**: One-click copy of trace IDs

## Screenshot

![Latency Breakdown Explorer](.github/screenshots/app-screenshot.png)
*DB Bottleneck example showing 1247ms total latency with percentage overlays (Order Service: 71.4%, Payment Gateway: 19.6%)*

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Navigate to http://localhost:3000

## Input Schema

```json
{
  "metadata": {
    "requestId": "trace_abc123",
    "endpoint": "/api/v1/users/profile",
    "timestamp": "2024-01-14T14:25:00Z",
    "status": "OK | SLOW | ERROR"
  },
  "services": [
    {"id": "api-gateway", "name": "API Gateway"}
  ],
  "segments": [
    {
      "serviceId": "api-gateway",
      "durationMs": 38,
      "breakdown": {
        "network": 10,
        "cpu": 18,
        "db": 10
      }
    }
  ]
}
```

## Validation Rules

- Every `serviceId` must exist in `services` array
- `durationMs` must equal sum of breakdown values
- No negative or zero durations
- At least one service and one segment required

## Architecture

```
src/
├── engine/          # UI-agnostic validation & parsing
├── components/      # React components
├── data/examples/   # Example JSON files
└── App.tsx          # Main application
```

## Segment Classification

- **Normal** (gray): < 200ms
- **Slow** (amber): 200-499ms
- **Critical** (red): ≥ 500ms

## Keyboard Shortcuts

- **ESC**: Close detail panel
- **← / →**: Navigate between segments

## Why This Is Not a Flamegraph

### What Are Flamegraphs?

Flamegraphs are **performance profiling visualizations** that show where CPU time is spent by aggregating stack traces sampled over time. They're designed to identify hot spots in code execution through statistical sampling.

### How This Tool Is Different

The Latency Breakdown Explorer focuses on **understanding latency in distributed systems**, not CPU profiling.

| Flamegraph | Latency Breakdown Explorer |
|------------|---------------------------|
| **Performance focus** | **Latency focus** |
| Aggregated CPU samples over time | Single request trace analysis |
| Statistical sampling | Deterministic breakdown |
| No dependency awareness | Service-to-service flow |
| Answers "where is CPU spent?" | Answers "where is time going?" |
| Profiling tool | Observability tool |

### Key Distinctions

**1. Causality vs Aggregation**

Flamegraphs aggregate thousands of stack samples to find statistical patterns. This tool analyzes a **single request's journey** through distributed services with exact timing.

**2. Temporal Ordering**

Flamegraphs collapse time into frequency counts. This tool preserves the **timeline** of a request, showing sequential service calls.

**3. Distributed vs Local**

Flamegraphs profile a single process. This tool visualizes **network latency, database waits, and external service calls** across multiple systems.

**4. Deterministic Analysis**

Given the same trace data, this tool produces identical output every time. No sampling, no probabilistic inference—just precise latency accounting.

### Use This When

- Investigating slow API requests
- Understanding distributed system bottlenecks  
- Diagnosing database or external service delays
- Analyzing end-to-end request latency

### Use Flamegraphs When

- Profiling CPU-bound code
- Finding hot functions in a single service
- Optimizing algorithmic performance
- Analyzing memory allocations

---

## Author

Built by **Yagiz** 

## License

MIT