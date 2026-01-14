import { LatencyInput } from './types';
import { Request, Segment, RequestStatus, SegmentDetails } from '../types';
import { classifySegmentType, calculateStartTimes, calculateTotalLatency } from './latencyCalculator';

/**
 * Map input status to UI status
 */
function mapStatus(inputStatus: 'OK' | 'SLOW' | 'ERROR'): RequestStatus {
    const statusMap: Record<string, RequestStatus> = {
        'OK': 'ok',
        'SLOW': 'slow',
        'ERROR': 'critical'
    };
    return statusMap[inputStatus] || 'ok';
}

/**
 * Transform input breakdown to segment details
 */
function transformBreakdown(breakdown: LatencyInput['segments'][0]['breakdown']): SegmentDetails {
    const details: SegmentDetails = {};

    if (breakdown.network !== undefined) details.network = breakdown.network;
    if (breakdown.cpu !== undefined) details.cpu = breakdown.cpu;
    if (breakdown.db !== undefined) details.database = breakdown.db;
    if (breakdown.externalCall !== undefined) details.externalCall = breakdown.externalCall;

    return details;
}

/**
 * Parse and transform LatencyInput into UI-ready Request format
 */
export function parseLatencyInput(input: LatencyInput): Request {
    // Create service lookup map
    const serviceMap = new Map(
        input.services.map(service => [service.id, service.name])
    );

    // Extract durations and calculate start times
    const durations = input.segments.map(seg => seg.durationMs);
    const startTimes = calculateStartTimes(durations);
    const totalLatency = calculateTotalLatency(durations);

    // Transform segments
    const segments: Segment[] = input.segments.map((inputSeg, index) => {
        const serviceName = serviceMap.get(inputSeg.serviceId) || inputSeg.serviceId;
        const segmentType = classifySegmentType(inputSeg.durationMs);

        return {
            id: `seg-${index}`,
            service: serviceName,
            duration: inputSeg.durationMs,
            startTime: startTimes[index],
            type: segmentType,
            details: transformBreakdown(inputSeg.breakdown)
        };
    });

    // Create Request object
    const request: Request = {
        id: `req-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        route: input.metadata.endpoint,
        traceId: input.metadata.requestId,
        totalLatency,
        status: mapStatus(input.metadata.status),
        timestamp: input.metadata.timestamp,
        segments
    };

    return request;
}
