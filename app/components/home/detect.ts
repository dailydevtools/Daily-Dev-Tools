import { formatJson } from "../../../packages/core-utils/src/json";
import { decodeJwt } from "../../../packages/core-utils/src/jwt";
import { decodeBase64 } from "../../../packages/core-utils/src/base64";
import { decodeUrl } from "../../../packages/core-utils/src/url";
import { unixToDate } from "../../../packages/core-utils/src/timestamp";
import { getAllCases } from "../../../packages/core-utils/src/case";

export interface Detection {
    kind: string;
    /** id of the full tool in app/data/tools.ts */
    toolId: string;
    output: string;
    error?: boolean;
}

const pretty = (value: unknown) => JSON.stringify(value, null, 2);

/** Work out what a pasted string is and run the matching tool on it. Order matters: most specific first. */
export function detect(raw: string): Detection | null {
    const input = raw.trim();
    if (!input) return null;

    if (/^[\w-]+\.[\w-]+\.[\w-]*$/.test(input)) {
        const jwt = decodeJwt(input);
        if (jwt.success) {
            const expiry = jwt.expiresAt && !isNaN(jwt.expiresAt.getTime())
                ? { [jwt.isExpired ? "expired" : "expires"]: jwt.expiresAt.toISOString() }
                : {};
            return { kind: "JWT", toolId: "jwt-decoder", output: pretty({ header: jwt.header, payload: jwt.payload, ...expiry }) };
        }
    }

    if (/^[[{]/.test(input)) {
        const json = formatJson(input);
        return json.success
            ? { kind: "JSON", toolId: "json-formatter", output: json.output }
            : { kind: "Broken JSON", toolId: "json-formatter", output: json.error ?? "Invalid JSON", error: true };
    }

    if (/^(\d{10}|\d{13})$/.test(input)) {
        const iso = unixToDate(Number(input));
        if (iso.success) {
            const date = new Date(String(iso.output));
            return { kind: "Unix timestamp", toolId: "timestamp-converter", output: pretty({ iso: iso.output, utc: date.toUTCString(), local: date.toLocaleString() }) };
        }
    }

    if (/^https?:\/\/\S+$/i.test(input) && URL.canParse(input)) {
        const url = new URL(input);
        const params: Record<string, string | string[]> = {};
        for (const key of new Set(url.searchParams.keys())) {
            const all = url.searchParams.getAll(key);
            params[key] = all.length > 1 ? all : all[0];
        }
        return { kind: "URL", toolId: "url-parser", output: pretty({ host: url.host, path: url.pathname, params, ...(url.hash && { hash: url.hash }) }) };
    }

    if (/%[0-9a-f]{2}/i.test(input)) {
        const decoded = decodeUrl(input);
        if (decoded.success) return { kind: "URL-encoded text", toolId: "url-encoder", output: decoded.output };
    }

    if (input.length >= 8 && input.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(input)) {
        const decoded = decodeBase64(input);
        // Plain words can be valid Base64 too; only trust it when the result is readable text.
        if (decoded.success && /^[\p{L}\p{N}\p{P}\p{S}\p{Zs}\r\n\t]+$/u.test(decoded.output)) {
            return { kind: "Base64", toolId: "base64-encoder", output: decoded.output };
        }
    }

    if (input.length > 80 || input.includes("\n")) {
        const words = input.split(/\s+/).length;
        return { kind: "Text", toolId: "word-counter", output: pretty({ words, characters: input.length, lines: input.split("\n").length }) };
    }

    const { camel, pascal, snake, kebab, constant } = getAllCases(input);
    return { kind: "Short text", toolId: "case-converter", output: pretty({ camel, pascal, snake, kebab, constant }) };
}
