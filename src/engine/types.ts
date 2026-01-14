// Input schema types (what users provide)
export interface InputMetadata {
  requestId: string;
  endpoint: string;
  timestamp: string;
  status: 'OK' | 'SLOW' | 'ERROR';
}

export interface Service {
  id: string;
  name: string;
}

export interface BreakdownDetails {
  network?: number;
  cpu?: number;
  db?: number;
  externalCall?: number;
}

export interface InputSegment {
  serviceId: string;
  durationMs: number;
  breakdown: BreakdownDetails;
}

export interface LatencyInput {
  metadata: InputMetadata;
  services: Service[];
  segments: InputSegment[];
}

// Validation types
export interface ValidationError {
  field: string;
  message: string;
}

export type ValidationResult<T> = 
  | { success: true; data: T }
  | { success: false; errors: ValidationError[] };
