// Converts cURL commands entirely in the browser: they often contain auth tokens,
// so they must never be sent to a server.
import { convertCurlToCode, TargetLanguage as SupportedLanguage } from './customCurlParser';

export type TargetLanguage =
    | 'python' | 'javascript' | 'node' | 'node-request' | 'php' | 'go' | 'rust' | 'java' | 'dart' | 'csharp' | 'swift' | 'ansible' | 'elixir' | 'kotlin' | 'matlab' | 'r' | 'ruby' | 'json';

export const convertCurl = async (curl: string, language: TargetLanguage): Promise<string> => {
    try {
        return convertCurlToCode(curl, language as SupportedLanguage);
    } catch (e) {
        return `Error parsing CURL command:\n${e instanceof Error ? e.message : e}`;
    }
};
