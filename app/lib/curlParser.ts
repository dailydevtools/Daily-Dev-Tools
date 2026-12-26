// cURL Parser - Extract structured data from cURL commands in the browser
import { HTTPMethod, HeaderParam, QueryParam, RequestBody } from './apiDocsTypes';
import { parseCustomCurl } from './customCurlParser';

export interface ParsedCurl {
    method: HTTPMethod;
    fullUrl: string;
    path: string;
    headers: HeaderParam[];
    queryParams: QueryParam[];
    requestBody?: RequestBody;
}

export async function parseCurl(curl: string): Promise<ParsedCurl> {
    try {
        const parsed = parseCustomCurl(curl);

        // Parse URL to extract path
        let path = '/';
        try {
            const urlObj = new URL(parsed.url);
            path = urlObj.pathname || '/';
        } catch {
            const match = parsed.url?.match(/https?:\/\/[^\/]+\/([^?]*)?/);
            path = match?.[1] ? `/${match[1]}` : '/';
        }

        // Convert headers to array format
        const headers = Object.entries(parsed.headers).map(([key, value]) => ({
            key,
            value,
            required: false,
        }));

        // Convert query params to array format
        const queryParams = Object.entries(parsed.queries || {}).map(([key, value]) => ({
            key,
            value,
            required: false,
        }));

        // Extract request body
        let requestBody;
        if (parsed.data) {
            const contentType = parsed.headers['Content-Type'] || 'application/json';
            let bodyContent = parsed.data;

            // Try to prettify JSON
            try {
                const jsonData = JSON.parse(parsed.data);
                bodyContent = JSON.stringify(jsonData, null, 2);
            } catch {
                // Keep as-is if not JSON
            }

            requestBody = {
                contentType,
                example: bodyContent,
            };
        }

        return {
            method: parsed.method as HTTPMethod,
            fullUrl: parsed.url,
            path,
            headers,
            queryParams,
            requestBody,
        };
    } catch (error) {
        throw new Error(`Failed to parse cURL: ${error instanceof Error ? error.message : error}`);
    }
}

// Validate if a string looks like a cURL command
export function isValidCurl(input: string): boolean {
    const trimmed = input.trim();
    return trimmed.startsWith('curl ') || trimmed.startsWith('curl\t') || trimmed === 'curl';
}
