import { tools } from './tools';

// Search Console, Dec 2026: Google crawled ~1,450 of our URLs and declined to index them, and never
// crawled ~1,800 more. We ask it to index only the English developer tools, where we can compete.
const INDEXED_CATEGORIES = ['Developer', 'Security', 'Design', 'Content'];
const INDEXED_EXTRAS = ['dns-lookup'];

export function isIndexable(toolId: string): boolean {
    const tool = tools.find((t) => t.id === toolId);
    return !!tool && (INDEXED_CATEGORIES.includes(tool.category) || INDEXED_EXTRAS.includes(toolId));
}

/** What people search for, where it differs from the tool's display name. */
export const seoTitles: Record<string, string> = {
    'secret-redactor': 'HAR Sanitizer: Remove Secrets From HAR, cURL & Logs',
    'curl-converter': 'Convert cURL to Python, JavaScript, Go & PHP',
    'deep-link-tester': 'Deep Link Tester for Android & iOS URL Schemes',
    'api-docs': 'cURL to API Documentation Generator',
    'json-formatter': 'JSON Formatter, Validator & Repair Tool',
    'jwt-decoder': 'JWT Decoder: Read a Token Without Uploading It',
    'text-diff': 'Text Diff Checker: Compare Two Texts Privately',
    'json-diff': 'JSON Diff: Compare Two JSON Objects',
    'crontab-generator': 'Crontab Generator: Build Cron Expressions',
    'sql-to-json': 'SQL INSERT to JSON Converter',
    'visual-database-designer': 'Visual Database Schema Designer With SQL Export',
    'mock-data-generator': 'Mock Data Generator: Random JSON & CSV',
    'htpasswd-generator': 'Htpasswd Generator for Basic Auth',
    'chmod-calculator': 'Chmod Calculator: Linux File Permissions',
    'timestamp-converter': 'Unix Timestamp Converter',
    'meta-tags': 'Meta Tag Generator With Open Graph & Twitter Cards',
};
