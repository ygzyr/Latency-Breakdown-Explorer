import { LatencyInput, ValidationError, ValidationResult } from './types';

export function validateLatencyInput(input: unknown): ValidationResult<LatencyInput> {
    const errors: ValidationError[] = [];

    // Check if input is an object
    if (!input || typeof input !== 'object') {
        return {
            success: false,
            errors: [{ field: 'root', message: 'Input must be a valid JSON object' }]
        };
    }

    const data = input as Record<string, unknown>;

    // Validate metadata
    if (!data.metadata || typeof data.metadata !== 'object') {
        errors.push({ field: 'metadata', message: 'Missing or invalid metadata object' });
    } else {
        const metadata = data.metadata as Record<string, unknown>;

        if (!metadata.requestId || typeof metadata.requestId !== 'string') {
            errors.push({ field: 'metadata.requestId', message: 'requestId is required and must be a string' });
        }

        if (!metadata.endpoint || typeof metadata.endpoint !== 'string') {
            errors.push({ field: 'metadata.endpoint', message: 'endpoint is required and must be a string' });
        }

        if (!metadata.timestamp || typeof metadata.timestamp !== 'string') {
            errors.push({ field: 'metadata.timestamp', message: 'timestamp is required and must be a string' });
        }

        if (!metadata.status || !['OK', 'SLOW', 'ERROR'].includes(metadata.status as string)) {
            errors.push({ field: 'metadata.status', message: 'status must be one of: OK, SLOW, ERROR' });
        }
    }

    // Validate services
    if (!Array.isArray(data.services)) {
        errors.push({ field: 'services', message: 'services must be an array' });
    } else {
        const services = data.services;

        if (services.length === 0) {
            errors.push({ field: 'services', message: 'At least one service is required' });
        }

        services.forEach((service, index) => {
            if (!service || typeof service !== 'object') {
                errors.push({ field: `services[${index}]`, message: 'Service must be an object' });
                return;
            }

            const svc = service as Record<string, unknown>;

            if (!svc.id || typeof svc.id !== 'string') {
                errors.push({ field: `services[${index}].id`, message: 'Service id is required and must be a string' });
            }

            if (!svc.name || typeof svc.name !== 'string') {
                errors.push({ field: `services[${index}].name`, message: 'Service name is required and must be a string' });
            }
        });

        // Check for duplicate service IDs
        const serviceIds = new Set<string>();
        services.forEach((service, index) => {
            const svc = service as Record<string, unknown>;
            if (typeof svc.id === 'string') {
                if (serviceIds.has(svc.id)) {
                    errors.push({ field: `services[${index}].id`, message: `Duplicate service ID: ${svc.id}` });
                }
                serviceIds.add(svc.id);
            }
        });
    }

    // Validate segments
    if (!Array.isArray(data.segments)) {
        errors.push({ field: 'segments', message: 'segments must be an array' });
    } else {
        const segments = data.segments;

        if (segments.length === 0) {
            errors.push({ field: 'segments', message: 'At least one segment is required' });
        }

        const serviceIds = Array.isArray(data.services)
            ? new Set((data.services as any[]).map(s => s.id).filter(Boolean))
            : new Set();

        segments.forEach((segment, index) => {
            if (!segment || typeof segment !== 'object') {
                errors.push({ field: `segments[${index}]`, message: 'Segment must be an object' });
                return;
            }

            const seg = segment as Record<string, unknown>;

            // Validate serviceId
            if (!seg.serviceId || typeof seg.serviceId !== 'string') {
                errors.push({ field: `segments[${index}].serviceId`, message: 'serviceId is required and must be a string' });
            } else if (!serviceIds.has(seg.serviceId)) {
                errors.push({
                    field: `segments[${index}].serviceId`,
                    message: `serviceId "${seg.serviceId}" does not exist in services array`
                });
            }

            // Validate durationMs
            if (typeof seg.durationMs !== 'number') {
                errors.push({ field: `segments[${index}].durationMs`, message: 'durationMs is required and must be a number' });
            } else if (seg.durationMs <= 0) {
                errors.push({ field: `segments[${index}].durationMs`, message: 'durationMs must be greater than 0' });
            }

            // Validate breakdown
            if (!seg.breakdown || typeof seg.breakdown !== 'object') {
                errors.push({ field: `segments[${index}].breakdown`, message: 'breakdown is required and must be an object' });
            } else {
                const breakdown = seg.breakdown as Record<string, unknown>;
                const validKeys = ['network', 'cpu', 'db', 'externalCall'];
                let breakdownSum = 0;

                Object.entries(breakdown).forEach(([key, value]) => {
                    if (!validKeys.includes(key)) {
                        errors.push({
                            field: `segments[${index}].breakdown.${key}`,
                            message: `Unknown breakdown key "${key}". Valid keys: ${validKeys.join(', ')}`
                        });
                    }

                    if (typeof value !== 'number') {
                        errors.push({
                            field: `segments[${index}].breakdown.${key}`,
                            message: `Breakdown value must be a number`
                        });
                    } else if (value < 0) {
                        errors.push({
                            field: `segments[${index}].breakdown.${key}`,
                            message: `Breakdown value cannot be negative`
                        });
                    } else {
                        breakdownSum += value;
                    }
                });

                // Validate that breakdown sum equals durationMs
                if (typeof seg.durationMs === 'number' && breakdownSum > 0) {
                    if (Math.abs(breakdownSum - seg.durationMs) > 0.01) {
                        errors.push({
                            field: `segments[${index}]`,
                            message: `durationMs (${seg.durationMs}) must equal the sum of breakdown values (${breakdownSum})`
                        });
                    }
                }

                if (Object.keys(breakdown).length === 0) {
                    errors.push({
                        field: `segments[${index}].breakdown`,
                        message: 'breakdown must contain at least one category'
                    });
                }
            }
        });
    }

    if (errors.length > 0) {
        return { success: false, errors };
    }

    return { success: true, data: data as LatencyInput };
}
