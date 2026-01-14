import { describe, it, expect } from 'vitest';
import {
    calculatePercentage,
    isSignificantPercentage,
    findBottleneckIndex,
    classifySegmentType
} from './latencyCalculator';

describe('Latency Calculator', () => {
    describe('calculatePercentage', () => {
        it('should calculate percentage correctly and round to 1 decimal', () => {
            // Test: Percentage calculation accuracy
            // WHY: Core functionality for showing contribution percentages in UI
            expect(calculatePercentage(50, 100)).toBe(50.0);
            expect(calculatePercentage(33, 100)).toBe(33.0);
            expect(calculatePercentage(156, 1000)).toBe(15.6);
            expect(calculatePercentage(1, 3)).toBe(33.3);
        });

        it('should handle edge case: zero total returns 0', () => {
            // Test: Division by zero protection
            // WHY: Prevents crashes when processing empty or invalid data
            expect(calculatePercentage(100, 0)).toBe(0);
        });

        it('should handle single segment = 100%', () => {
            // Test: Single segment edge case
            // WHY: Common scenario when analyzing simple requests
            expect(calculatePercentage(500, 500)).toBe(100.0);
        });
    });

    describe('isSignificantPercentage', () => {
        it('should return true for percentages >= 5%', () => {
            // Test: Significance threshold
            // WHY: UI should only show percentages that are meaningful (reduces clutter)
            expect(isSignificantPercentage(5.0)).toBe(true);
            expect(isSignificantPercentage(10.0)).toBe(true);
            expect(isSignificantPercentage(50.0)).toBe(true);
        });

        it('should return false for percentages < 5%', () => {
            // Test: Filter out noise
            // WHY: Small percentages (< 5%) don't warrant visual display
            expect(isSignificantPercentage(4.9)).toBe(false);
            expect(isSignificantPercentage(1.0)).toBe(false);
            expect(isSignificantPercentage(0.0)).toBe(false);
        });
    });

    describe('findBottleneckIndex', () => {
        it('should find the segment with highest latency (bottleneck)', () => {
            // Test: Bottleneck detection
            // WHY: Identifying the largest contributor is crucial for latency analysis
            const durations = [50, 200, 800, 150];
            expect(findBottleneckIndex(durations)).toBe(2); // 800ms at index 2
        });

        it('should return first index when all durations are equal', () => {
            // Test: Tie-breaking behavior
            // WHY: Deterministic - always returns first occurrence
            const durations = [100, 100, 100];
            expect(findBottleneckIndex(durations)).toBe(0);
        });

        it('should return -1 for empty array', () => {
            // Test: Empty input handling
            // WHY: Graceful handling of edge cases
            expect(findBottleneckIndex([])).toBe(-1);
        });

        it('should work with single segment', () => {
            // Test: Single segment = bottleneck
            // WHY: Valid scenario for minimal traces
            expect(findBottleneckIndex([500])).toBe(0);
        });
    });

    describe('classifySegmentType', () => {
        it('should classify critical segments (>= 500ms)', () => {
            // Test: Critical threshold
            // WHY: Visual color coding depends on accurate classification
            expect(classifySegmentType(500)).toBe('critical');
            expect(classifySegmentType(1000)).toBe('critical');
        });

        it('should classify slow segments (200-499ms)', () => {
            // Test: Slow threshold
            // WHY: Amber color for concerning but not critical latency
            expect(classifySegmentType(200)).toBe('slow');
            expect(classifySegmentType(499)).toBe('slow');
        });

        it('should classify normal segments (< 200ms)', () => {
            // Test: Normal threshold
            // WHY: Gray color for acceptable latency
            expect(classifySegmentType(0)).toBe('normal');
            expect(classifySegmentType(100)).toBe('normal');
            expect(classifySegmentType(199)).toBe('normal');
        });
    });
});
