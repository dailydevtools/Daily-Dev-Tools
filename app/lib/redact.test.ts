// Run: npx tsx app/lib/redact.test.ts
import assert from "node:assert";
import { redact, restore } from "./redact";

const JWT = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0MiJ9.c2lnbmF0dXJl";
// [input, strings that must be gone, strings that must stay]
const cases: [string, string[], string[]][] = [
    [`curl https://api.x.io/v1?token=abc123&page=2 -H 'Authorization: Bearer ${JWT}' -H 'Accept: application/json'`, ["abc123", JWT], ["page=2", "Bearer ", "application/json"]],
    [`curl -u admin:hunter22 https://x.io -b 'sid=s3cr3t; theme=dark'`, ["hunter22", "s3cr3t"], ["admin", "https://x.io"]],
    [`curl -H "Cookie: a=1; sid=zzz" -H "X-Api-Key: k-9988"`, ["sid=zzz", "k-9988"], ["X-Api-Key: "]],
    ["DATABASE_URL=postgres://app:pa55@db.host/prod\nSTRIPE_SECRET_KEY=sk_live_abcdefghijklmnop\nPORT=3000", ["pa55", "sk_live_abcdefghijklmnop"], ["postgres://app:", "db.host/prod", "PORT=3000"]],
    [`{"password":"p w d!","max_tokens":4096,"token_type":"bearer","id":12345678901234567890}`, ["p w d!"], ["4096", `"token_type":"bearer"`, "12345678901234567890"]],
    [`"text":"{\\"access_token\\":\\"abc-escaped\\",\\"ok\\":true}"`, ["abc-escaped"], [`\\"ok\\":true`]],
    [`{"headers":[{"name":"Authorization","value":"Basic Zm9vOmJhcg=="},{"name":"Accept","value":"*/*"},{"name":"set-cookie","value":"q=\\"x\\"; Path=/"}],"cookies":[{"name":"theme","value":"cookieval1"}]}`, ["Zm9vOmJhcg==", "Path=/", "cookieval1"], ["*/*", `"theme"`]],
    // OAuth sign-in in a HAR: the same secret shows up in the URL, the parsed query and the body.
    [`{"url":"https://a.io/cb?code=oauth1&page=2","queryString":[{"name":"code","value":"oauth1"},{"name":"page","value":"2"}],"headers":[{"name":"x-session","value":"sess2"},{"name":"X-XSRF-TOKEN","value":"xsrf3"}],"text":"{\\"otp\\":\\"445566\\",\\"country_code\\":\\"IN\\"}"}`, ["oauth1", "sess2", "xsrf3", "445566"], ["page=2", `"name":"page","value":"2"`, "IN"]],
    ["code_verifier=ver1fier&SAMLResponse=PHNhbWw", ["ver1fier", "PHNhbWw"], []],
    ["laptop: 15 inch, status code: 200, unicode=yes", [], ["15 inch", "200", "unicode=yes"]],
    ["2026-01-01 login ann@corp.com from 10.2.3.4 key AKIAIOSFODNN7EXAMPLE", ["ann@corp.com", "10.2.3.4", "AKIAIOSFODNN7EXAMPLE"], ["2026-01-01 login"]],
    ["-----BEGIN RSA PRIVATE KEY-----\nMIIabc\n-----END RSA PRIVATE KEY-----", ["MIIabc"], []],
    ["const token = process.env.TOKEN; API_KEY=$KEY; host 127.0.0.1", [], ["process.env.TOKEN", "$KEY", "127.0.0.1"]],
];
for (const [input, gone, stay] of cases) {
    const { output, found } = redact(input);
    for (const s of gone) assert(!output.includes(s), `leaked ${s} in: ${output}`);
    for (const s of stay) assert(output.includes(s), `lost ${s} in: ${output}`);
    assert.equal(restore(output, found), input);
}
assert.equal(redact("a@b.io 8.8.8.8", { personal: false }).output, "a@b.io 8.8.8.8");
const twice = redact("token=samesame1 x token=samesame1");
assert.equal(twice.found.length, 1);

// A 5 MB response body must not hang the tab.
const big = `{"text":"${"aGVsbG8gd29ybGQ".repeat(350_000)}","token":"tail-secret"}`;
const start = Date.now();
assert(!redact(big).output.includes("tail-secret"));
const ms = Date.now() - start;
assert(ms < 5000, `slow: ${ms}ms`);
console.log(`redact: ${cases.length + 3} checks passed, 5 MB in ${ms}ms`);
