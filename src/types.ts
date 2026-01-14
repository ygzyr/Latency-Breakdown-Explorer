export type SegmentType = 'normal' | 'slow' | 'critical';
export type RequestStatus = 'ok' | 'slow' | 'critical';

export interface SegmentDetails {
  network?: number;
  cpu?: number;
  database?: number;
  externalCall?: number;
  processing?: number;
}

export interface Segment {
  id: string;
  service: string;
  duration: number;
  startTime: number;
  type: SegmentType;
  details: SegmentDetails;
}

export interface Request {
  id: string;
  route: string;
  traceId: string;
  totalLatency: number;
  status: RequestStatus;
  timestamp: string;
  segments: Segment[];
}
