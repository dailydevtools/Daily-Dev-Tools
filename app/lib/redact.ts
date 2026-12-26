// Finds secrets in pasted text (cURL, HAR, .env, logs, JSON) and swaps each for a numbered
// placeholder. Works on raw text rather than parsed JSON so formatting and big numbers survive.
export interface Redaction { placeholder: string; value: string; type: string }

// Bounded or literal-first patterns only: HAR files hold megabytes of base64, and a leading
// `[\w-]*` would make these quadratic.
const KEY = String.raw`(?:pass(?:word|wd|phrase)?|secret|token|api[_-]?key|access[_-]?key(?:[_-]?id)?|secret[_-]?key|private[_-]?key|credentials?|session[_-]?id|session|jsessionid|phpsessid|[cx]srf|otp|passcode|saml(?:response|request)|assertion|verifier)`;
const HEADER = String.raw`(?:(?:proxy-)?authorization|(?:set-)?cookie|[\w-]{0,40}${KEY}|(?:x-)?auth|code|sig|signature|sid|x-amz-(?:signature|credential))`;
const STR = String.raw`(?:[^"\\]|\\.)`;

// Group 1 is kept, group 2 is the secret. Broad rules run first so a cookie becomes one placeholder.
const RULES: [type: string, pattern: RegExp][] = [
    ["PRIVATE_KEY", /()(-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----)/g],
    ["HEADER", new RegExp(String.raw`("name"\s*:\s*"${HEADER}"\s*,\s*"value"\s*:\s*")(${STR}+)`, "gi")],
    ["COOKIE", /(\b(?:set-)?cookie:[ \t]*)([^"'\r\n]+)/gi],
    ["COOKIE", /((?:^|\s)(?:-b|--cookie)\s+["']?)([^"'\s][^"'\r\n]*=[^"'\r\n]*)/g],
    ["AUTH", /(\bauthorization\\*["']?\s*[:=]\s*\\*["']?(?:(?:bearer|basic|token|apikey|digest)\s+)?)([^\s"'\\]+)/gi],
    ["AUTH", /(\bbearer\s+)([\w.~+/-]{12,}=*)/gi],
    ["PASSWORD", /((?:^|\s)(?:-u|--user)\s+["']?[^\s:"']{1,100}:)([^\s"']+)/g],
    ["PASSWORD", /(:\/\/[^\s:@/"']{0,100}:)([^\s@/"']+)(?=@)/g],
    ["JWT", /()(\beyJ[\w-]{5,}\.eyJ[\w-]{5,}\.[\w-]*)/g],
    ["API_KEY", /()(\b(?:sk-[\w-]{16,}|[sr]k_(?:live|test)_\w{10,}|gh[pousr]_\w{20,}|github_pat_\w{20,}|glpat-[\w-]{16,}|xox[abeoprs]-[\w-]{10,}|(?:AKIA|ASIA)[A-Z0-9]{16}|AIza[\w-]{30,}|npm_\w{30,}|hf_\w{20,}|SG\.[\w-]{16,}\.[\w-]{16,})\b)/g],
    ["SECRET", new RegExp(String.raw`(${KEY}\\*["']?\s*[:=]\s*\\*")([^"\\\r\n]+)`, "gi")],
    ["SECRET", new RegExp(String.raw`(${KEY}\\*["']?\s*[:=]\s*\\*')([^'\\\r\n]+)`, "gi")],
    ["SECRET", new RegExp(String.raw`(${KEY}["']?[ \t]*[:=][ \t]*)([^\s"'\\&;,(){}\[\]]+)`, "gi")],
    ["SECRET", /([?&](?:key|auth|sid|sig|signature|code|x-amz-signature|x-amz-credential)=)([^&\s"'\\]+)/gi],
];
const PERSONAL: typeof RULES = [
    ["EMAIL", /()(\b[\w.+-]{1,64}@[\w-]{1,63}(?:\.[\w-]{1,63}){1,5}\b)/g],
    ["IP", /()(\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b)/g],
];

// Not secrets: earlier placeholders, variable references, empty-ish literals, local addresses.
const SAFE = /^(?:\[REDACTED_.*|\$.*|%\w+%|<.*>|process\.env.*|os\.environ.*|null|undefined|none|true|false|\*+|127\.0\.0\.1|0\.0\.0\.0)$/i;

export function redact(text: string, { personal = true } = {}): { output: string; found: Redaction[] } {
    const byValue = new Map<string, Redaction>();
    const counts: Record<string, number> = {};

    const swap = (type: string, value: string) => {
        if (SAFE.test(value)) return value;
        let hit = byValue.get(value);
        if (!hit) {
            counts[type] = (counts[type] ?? 0) + 1;
            hit = { placeholder: `[REDACTED_${type}_${counts[type]}]`, value, type };
            byValue.set(value, hit);
        }
        return hit.placeholder;
    };

    // HAR lists cookies again as objects whose names say nothing about being secret.
    let output = text.replace(/"cookies"\s*:\s*\[(?:"(?:[^"\\]|\\.)*"|[^"\]])*\]/g, (block) =>
        block.replace(new RegExp(String.raw`("value"\s*:\s*")(${STR}+)`, "g"), (_, keep, value) => keep + swap("COOKIE", value)));

    for (const [type, pattern] of personal ? [...RULES, ...PERSONAL] : RULES) {
        output = output.replace(pattern, (_, keep, value) => keep + swap(type, value));
    }
    return { output, found: [...byValue.values()] };
}

/** Puts the real values back, newest first because a later value can contain an earlier placeholder. */
export function restore(text: string, found: Redaction[]): string {
    return found.reduceRight((out, { placeholder, value }) => out.split(placeholder).join(value), text);
}
