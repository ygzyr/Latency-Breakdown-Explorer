import { Request } from '../types';
import { ValidationError, ValidationResult } from './types';
import { validateLatencyInput } from './validator';
import { parseLatencyInput } from './parser';

/**
 * Main engine API: Process raw JSON input into UI-ready Request format
 * 
 * @param jsonInput - Raw JSON input (unknown type for safety)
 * @returns ValidationResult containing either parsed Request or validation errors
 * 
 * This is the single entry point for processing latency data.
 * It validates the input and transforms it into the format expected by the UI.
 */
export function processLatencyInput(jsonInput: unknown): ValidationResult<Request> {
    // Step 1: Validate input schema
    const validationResult = validateLatencyInput(jsonInput);

    if (!validationResult.success) {
        return validationResult;
    }

    // Step 2: Parse and transform into UI format
    try {
        const request = parseLatencyInput(validationResult.data);
        return { success: true, data: request };
    } catch (error) {
        return {
            success: false,
            errors: [{
                field: 'parsing',
                message: `Parsing error: ${error instanceof Error ? error.message : 'Unknown error'}`
            }]
        };
    }
}

// Export types for consumers
export type { ValidationError, ValidationResult } from './types';
