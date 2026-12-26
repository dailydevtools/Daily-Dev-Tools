// Run: npx tsx app/components/home/detect.test.ts
import assert from "node:assert";
import { detect } from "./detect";

const cases: [string, string | undefined][] = [
    ["  ", undefined],
    ['{"a":1}', "JSON"],
    ['{"a":1,}', "Broken JSON"],
    ["eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0MiJ9.c2ln", "JWT"],
    ["www.example.com", "Short text"], // three dotted parts, not a JWT
    ["1767225600", "Unix timestamp"],
    ["1767225600000", "Unix timestamp"],
    ["https://a.dev/x?tag=1&tag=2", "URL"],
    ["hello%20world", "URL-encoded text"],
    ["100%25 off", "URL-encoded text"],
    ["aGVsbG8gd29ybGQ=", "Base64"],
    ["password", "Short text"], // valid Base64 alphabet, unreadable result
    ["user profile id", "Short text"],
    ["line one\nline two", "Text"],
];
for (const [input, kind] of cases) assert.equal(detect(input)?.kind, kind, input);
assert.match(detect("https://a.dev/x?tag=1&tag=2")!.output, /"tag": \[/);
console.log(`${cases.length} cases ok`);
