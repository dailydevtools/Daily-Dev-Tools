export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
  tags: string[];
  // `html` holds English-only text; otherwise `key` points at the BlogContent translations.
  blocks: ({ type: 'h2' | 'h3' | 'p' | 'ul' | 'pre' } & ({ key: string } | { html: string }))[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: "share-har-file-safely",
    title: "How to Share a HAR File Safely (Remove Cookies and Tokens)",
    excerpt: "HAR files can hold session tokens, passwords and API keys. What Chrome removes for you, what it leaves in, and how to clean the rest before you send it.",
    category: "Security",
    date: "Dec 26, 2026",
    readTime: "4 min read",
    tags: ["HAR", "Security", "DevTools", "cURL"],
    blocks: [
      { type: "p", html: "A HAR file is a recording of your browser's network traffic. Support teams ask for one because it shows every request, header and response. That is also the risk: it can hold everything someone needs to act as you." },
      { type: "p", html: "This is not hypothetical. In October 2023 an attacker got into Okta's support system, took HAR files that customers had uploaded, and used the session tokens inside to <a href=\"https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/\" class=\"text-[#fb923c] underline\">hijack the sessions of five customers</a>." },
      { type: "h2", html: "Chrome already removes some of it" },
      { type: "p", html: "Since version 130, Chromium browsers such as Chrome and Edge export a sanitized HAR by default. It leaves out the <code class=\"bg-[var(--card-hover-bg)] px-1.5 py-0.5 rounded font-mono text-[0.9em] text-[#fb923c]\">Cookie</code>, <code class=\"bg-[var(--card-hover-bg)] px-1.5 py-0.5 rounded font-mono text-[0.9em] text-[#fb923c]\">Set-Cookie</code> and <code class=\"bg-[var(--card-hover-bg)] px-1.5 py-0.5 rounded font-mono text-[0.9em] text-[#fb923c]\">Authorization</code> headers. To include them you have to turn on “Allow to generate HAR with sensitive data” in the DevTools network settings." },
      { type: "p", html: "If support does not ask for the full version, send the sanitized one. Do not assume other browsers or tools do the same." },
      { type: "h2", html: "What a sanitized HAR can still contain" },
      { type: "ul", html: "<li>Tokens in URLs, such as <code class=\"bg-[var(--card-hover-bg)] px-1.5 py-0.5 rounded font-mono text-[0.9em] text-[#fb923c]\">?access_token=…</code> or an OAuth <code class=\"bg-[var(--card-hover-bg)] px-1.5 py-0.5 rounded font-mono text-[0.9em] text-[#fb923c]\">code=</code></li><li>API keys in custom headers, such as <code class=\"bg-[var(--card-hover-bg)] px-1.5 py-0.5 rounded font-mono text-[0.9em] text-[#fb923c]\">X-Api-Key</code></li><li>Passwords and one-time codes in form or JSON bodies</li><li>New tokens in response bodies, for example after a sign-in or refresh</li><li>Names, emails and other customer data in API responses</li>" },
      { type: "h2", html: "How to share a HAR file safely" },
      { type: "h3", html: "1. Record as little as possible" },
      { type: "p", html: "Open DevTools, clear the Network tab, start recording just before the problem and stop right after it. Use a test account if you can, and avoid recording the sign-in itself." },
      { type: "h3", html: "2. Export the sanitized version" },
      { type: "p", html: "In the Network tab, choose “Export HAR (sanitized)”." },
      { type: "h3", html: "3. Remove what is left" },
      { type: "p", html: "Run the file through a sanitizer. Our <a href=\"/tools/secret-redactor\" class=\"text-[#fb923c] underline\">HAR sanitizer</a> runs in your browser and replaces tokens, cookies, passwords, emails and IP addresses with placeholders. It works on cURL commands, logs and .env files too. Cloudflare also has an <a href=\"https://github.com/cloudflare/har-sanitizer\" class=\"text-[#fb923c] underline\">open source HAR sanitizer</a>." },
      { type: "h3", html: "4. Search the result yourself" },
      { type: "p", html: "No pattern list catches everything. A HAR is plain text, so open it in an editor and search for your email address, your password and words like these:" },
      { type: "pre", html: "token\nsecret\npassword\nsession\ncode=\neyJ" },
      { type: "p", html: "<code class=\"bg-[var(--card-hover-bg)] px-1.5 py-0.5 rounded font-mono text-[0.9em] text-[#fb923c]\">eyJ</code> is how most JWTs start. Base64-encoded response bodies are not readable this way, so delete them if support does not need them." },
      { type: "h3", html: "5. Sign out afterwards" },
      { type: "p", html: "On most sites, signing out ends the session, so a leaked cookie stops working. If an API key was in the file, replace the key." },
      { type: "h2", html: "The same applies to “Copy as cURL” and AI chats" },
      { type: "p", html: "“Copy as cURL” copies the request as your browser sent it, which can include your live session cookie. Pasting that into a chat, a ticket or an AI assistant shares the cookie too. Redact it first. If you use placeholders, the AI can still follow the request, and you can put the real values back into its answer on your own machine." },
      { type: "h2", html: "If you already shared one" },
      { type: "ul", html: "<li>Sign out of every session for that account.</li><li>Replace any API keys or tokens that were in the file.</li><li>Ask the person who received it to delete it.</li><li>For a work account, tell your security team.</li>" },
    ],
  },
  {
    slug: "json-formatting-best-practices",
    title: "JSON Formatting: Best Practices for Developers",
    excerpt: "Learn why proper JSON formatting matters for debugging and how to automate it in your workflow.",
    category: "Development",
    date: "Jan 15, 2026",
    readTime: "5 min read",
    tags: ["JSON", "Web Development", "Best Practices", "Debugging"],
    blocks: [{ "type": "h2", "key": "block_1" }, { "type": "p", "key": "block_2" }, { "type": "h3", "key": "block_3" }, { "type": "p", "key": "block_4" }, { "type": "h3", "key": "block_5" }, { "type": "p", "key": "block_6" }, { "type": "h3", "key": "block_7" }, { "type": "p", "key": "block_8" }],
  },
  {
    slug: "mastering-regex",
    title: "Mastering Regular Expressions: A visual guide",
    excerpt: "Regex doesn't have to be scary. We break down common patterns for email validation, URLs, and more.",
    category: "Tutorial",
    date: "Jan 12, 2026",
    readTime: "8 min read",
    tags: ["Regex", "JavaScript", "Validation", "Programming"],
    blocks: [{ "type": "h2", "key": "block_1" }, { "type": "p", "key": "block_2" }, { "type": "h3", "key": "block_3" }, { "type": "ul", "key": "block_4" }, { "type": "p", "key": "block_5" }],
  },
  {
    slug: "cron-job-scheduling",
    title: "Cron Jobs Demystified: How to Schedule Tasks",
    excerpt: "Understand the 5-star syntax of Cron and how to schedule backups, emails, and scripts on Linux.",
    category: "DevOps",
    date: "Jan 10, 2026",
    readTime: "6 min read",
    tags: ["Cron", "Linux", "DevOps", "Automation"],
    blocks: [{ "type": "h2", "key": "block_1" }, { "type": "p", "key": "block_2" }, { "type": "p", "key": "block_3" }, { "type": "pre", "key": "block_4" }, { "type": "h3", "key": "block_5" }, { "type": "p", "key": "block_6" }, { "type": "p", "key": "block_7" }],
  },
  {
    slug: "secure-password-storage-local",
    title: "Why Local Password Managers Are Safer (KeyPass Alternative)",
    excerpt: "Cloud breaches are common. Learn why storing passwords locally with AES-256 encryption is the safest bet for personal security.",
    category: "Security",
    date: "Jan 18, 2026",
    readTime: "7 min read",
    tags: ["Security", "Privacy", "Encryption", "Password Manager"],
    blocks: [{ "type": "h2", "key": "block_1" }, { "type": "p", "key": "block_2" }, { "type": "h2", "key": "block_3" }, { "type": "p", "key": "block_4" }, { "type": "h3", "key": "block_5" }, { "type": "ul", "key": "block_6" }, { "type": "p", "key": "block_7" }],
  },
];
