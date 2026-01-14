import { SegmentType } from '../types';

/**
 * Classify segment severity based on duration
 * Deterministic thresholds:
 * - >= 500ms: critical
 * - >= 200ms: slow
 * - < 200ms: normal
 */
export function classifySegmentType(durationMs: number): SegmentType {
    if (durationMs >= 500) {
        return 'critical';
    } else if (durationMs >= 200) {
        return 'slow';
    }
    return 'normal';
}

/**
 * Calculate percentage contribution to total latency
 * Rounded to 1 decimal place
 */
export function calculatePercentage(partialMs: number, totalMs: number): number {
    if (totalMs === 0) return 0;
    return Math.round((partialMs / totalMs) * 100 * 10) / 10; // Round to 1 decimal place
}

/**
 * Check if percentage is significant enough to display (>= 5%)
 */
export function isSignificantPercentage(percentage: number): boolean {
    return percentage >= 5.0;
}

/**
 * Find the segment with the highest latency contribution (bottleneck)
 * Returns the index of the bottleneck segment
 */
export function findBottleneckIndex(durations: number[]): number {
    if (durations.length === 0) return -1;

    let maxIndex = 0;
    let maxDuration = durations[0];

    for (let i = 1; i < durations.length; i++) {
        if (durations[i] > maxDuration) {
            maxDuration = durations[i];
            maxIndex = i;
        }
    }

    return maxIndex;
}

/**
 * Calculate cumulative start times for segments
 */
export function calculateStartTimes(durations: number[]): number[] {
    const startTimes: number[] = [];
    let cumulative = 0;

    for (const duration of durations) {
        startTimes.push(cumulative);
        cumulative += duration;
    }

    return startTimes;
}

/**
 * Calculate total latency from segments
 */
export function calculateTotalLatency(durations: number[]): number {
    return durations.reduce((sum, duration) => sum + duration, 0);
}
