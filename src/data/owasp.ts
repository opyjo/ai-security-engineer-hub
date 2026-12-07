// OWASP Top 10:2025 cheat sheet content.
// Category names and order match https://top10.owasp.org/2025/

export type ActorId =
  | "user"
  | "attacker"
  | "browser"
  | "server"
  | "db"
  | "npm"
  | "logs"
  | "cloud"
  | "thirdparty"
  | "api"
  | "llm"
  | "tool"
  | "vectordb"
  | "internal"
  | "victim"
  | "doc";

export interface Actor {
  id: ActorId;
  label: string;
}

export interface FlowStep {
  from: ActorId;
  to: ActorId;
  text: string;
  /** "bad" = the harmful step, "good" = the step where the fix stops it */
  tone?: "bad" | "good";
}

export interface OwaspLink {
  label: string;
  url: string;
}

export interface OwaspRisk {
  code: string;
  slug: string;
  name: string;
  oneLiner: string;
  analogy: string;
  explanation: string;
  actors: Actor[];
  attackFlow: FlowStep[];
  fixedFlow: FlowStep[];
  codeLang: string;
  vulnerableCode: string;
  fixedCode: string;
  howToTest: string[];
  prevent: string[];
  practice: OwaspLink[];
  interview: { q: string; a: string };
  quiz: { q: string; options: string[]; answer: number; why: string };
  /** Where this risk shows up on the app map (an id from the page's hotspot list) */
  hotspot: string;
}

export interface Hotspot {
  id: string;
  label: string;
  detail: string;
  /** Shown when no risk is mapped to this spot */
  fallback?: string;
}

export const ACTORS = {
  user: { id: "user", label: "User" },
  attacker: { id: "attacker", label: "Attacker" },
  browser: { id: "browser", label: "Browser" },
  server: { id: "server", label: "Next.js server" },
  db: { id: "db", label: "Database" },
  npm: { id: "npm", label: "npm package" },
  logs: { id: "logs", label: "Logs & alerts" },
  cloud: { id: "cloud", label: "Cloud storage" },
  thirdparty: { id: "thirdparty", label: "Third party" },
  api: { id: "api", label: "API" },
  llm: { id: "llm", label: "LLM" },
  tool: { id: "tool", label: "Tool / plugin" },
  vectordb: { id: "vectordb", label: "Vector DB" },
  internal: { id: "internal", label: "Internal service" },
  victim: { id: "victim", label: "Victim" },
  doc: { id: "doc", label: "Web page / doc" }
} satisfies Record<ActorId, Actor>;
const A = ACTORS;

export const OWASP_RISKS: OwaspRisk[] = [
  {
    code: "A01",
    slug: "broken-access-control",
    name: "Broken Access Control",
    oneLiner: "A logged-in user can see or change things that aren't theirs.",
    analogy:
      "Your apartment key opens your door, and it also opens your neighbour's. The front door (login) works fine, but nobody checks which flat you walk into.",
    explanation:
      "Authentication answers \"who are you?\". Access control answers \"what are you allowed to touch?\". This risk happens when the app checks that you are logged in, or that you are in the right group, but never checks that the specific record belongs to you. The classic version is changing an ID in a URL or API call (also called IDOR or BOLA). It also happens when a check only lives in React (a hidden button), so anyone calling the API directly skips it.",
    hotspot: "server",
    actors: [A.attacker, A.server, A.db],
    attackFlow: [
      { from: "attacker", to: "server", text: "Logs in normally as user 101 and gets a valid session." },
      { from: "attacker", to: "server", text: "Calls GET /api/claims/501, changing the ID from their own claim 500." },
      { from: "server", to: "server", text: "Checks: logged in? Yes. In Finance group? Yes. Stops there." },
      { from: "server", to: "db", text: "SELECT * FROM claims WHERE id = 501" },
      { from: "db", to: "attacker", text: "Returns a colleague's claim. Data leaked.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "server", text: "Logs in as user 101 and calls GET /api/claims/501." },
      { from: "server", to: "server", text: "Takes the user ID from the session, never from the request." },
      { from: "server", to: "db", text: "SELECT * FROM claims WHERE id = 501 AND owner_id = 101" },
      { from: "db", to: "server", text: "No rows: claim 501 is not theirs." },
      { from: "server", to: "attacker", text: "404 Not Found. Nothing leaked.", tone: "good" }
    ],
    codeLang: "ts",
    vulnerableCode: `// app/api/claims/[id]/route.ts  ❌
export async function GET(req: Request, { params }) {
  const session = await getSession();
  if (!session?.groups.includes("Finance")) {
    return new Response("Forbidden", { status: 403 });
  }
  // Any Finance user can read ANY claim by changing the id
  const claim = await db.claim.findUnique({
    where: { id: params.id },
  });
  return Response.json(claim);
}`,
    fixedCode: `// app/api/claims/[id]/route.ts  ✅
export async function GET(req: Request, { params }) {
  const session = await getSession();
  if (!session?.groups.includes("Finance")) {
    return new Response("Forbidden", { status: 403 });
  }
  // Ownership is part of the query itself
  const claim = await db.claim.findFirst({
    where: { id: params.id, ownerId: session.userId },
  });
  if (!claim) return new Response("Not found", { status: 404 });
  return Response.json(claim);
}`,
    howToTest: [
      "Create two test accounts, A and B, on a local or staging copy.",
      "Log in as A, capture a request with an ID in Burp Suite, and send it to Repeater.",
      "Swap in one of B's IDs. If you get B's data back, you found broken access control.",
      "Call admin-only API routes directly as a normal user, without clicking through the UI."
    ],
    prevent: [
      "Check permissions on the server in every API route, route handler and server action.",
      "Take the user ID from the session, never from the URL or request body.",
      "Put ownership into the database query (or use Supabase row-level security).",
      "Deny by default: new routes start locked.",
      "Write the check once (a canAccess helper) and reuse it everywhere."
    ],
    practice: [
      { label: "PortSwigger: Access control labs", url: "https://portswigger.net/web-security/access-control" },
      { label: "OWASP Authorization Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" }
    ],
    interview: {
      q: "What's the difference between authentication and authorization, and how would you stop IDOR in a Next.js API?",
      a: "Authentication proves who the user is; authorization decides what they can access. To stop IDOR, I'd read the user ID from the server-side session, scope every query by owner or tenant, return 404 when nothing matches, and centralise the check in one helper so no route forgets it. Then I'd test it with two accounts in Burp."
    },
    quiz: {
      q: "A Finance user changes /api/claims/500 to /api/claims/501 and sees a colleague's claim. The app checked their AD group. What was missing?",
      options: [
        "A stronger password policy",
        "A check that claim 501 belongs to this user",
        "HTTPS on the API",
        "Hiding the claim ID in the React UI"
      ],
      answer: 1,
      why: "The group check proved they're allowed in the app, not that this record is theirs. Ownership must be checked on the server."
    }
  },
  {
    code: "A02",
    slug: "security-misconfiguration",
    name: "Security Misconfiguration",
    oneLiner: "The code is fine, but a setting leaves a door open.",
    analogy:
      "You install a great lock, then leave the spare key under the mat, or leave the window open. Nothing is broken; it's just set up wrong.",
    explanation:
      "This covers risky settings anywhere in the stack: a public S3 bucket, debug mode or stack traces in production, default admin passwords, overly open CORS, missing security headers, a Supabase table with row-level security switched off, or a secret exposed through a NEXT_PUBLIC_ variable. It moved up to number two in 2025 because modern apps are mostly configuration.",
    hotspot: "cloud",
    actors: [A.attacker, A.cloud],
    attackFlow: [
      { from: "attacker", to: "cloud", text: "Guesses a bucket name: acme-invoices.s3.amazonaws.com" },
      { from: "cloud", to: "attacker", text: "Bucket allows public listing, so it returns every file name." },
      { from: "attacker", to: "cloud", text: "Downloads invoices.csv" },
      { from: "cloud", to: "attacker", text: "Customer data leaked, without hacking any code.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "cloud", text: "Guesses the bucket name and asks for the file list." },
      { from: "cloud", to: "attacker", text: "Block Public Access is on: 403 Access Denied.", tone: "good" },
      { from: "attacker", to: "cloud", text: "Tries a direct file URL." },
      { from: "cloud", to: "attacker", text: "403. Files are only reachable through short-lived signed URLs.", tone: "good" }
    ],
    codeLang: "json",
    vulnerableCode: `// S3 bucket policy  ❌
{
  "Statement": [{
    "Effect": "Allow",
    "Principal": "*",
    "Action": ["s3:GetObject", "s3:ListBucket"],
    "Resource": ["arn:aws:s3:::acme-invoices",
                 "arn:aws:s3:::acme-invoices/*"]
  }]
}
// .env  ❌ secret shipped to every browser
NEXT_PUBLIC_STRIPE_SECRET_KEY=sk_live_...`,
    fixedCode: `// S3: turn on Block Public Access, no "Principal": "*"
// Let only the app's role read, and serve files
// through short-lived presigned URLs  ✅
{
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "AWS": "arn:aws:iam::123:role/app-server" },
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::acme-invoices/*"
  }]
}
// .env  ✅ server-only, no NEXT_PUBLIC_ prefix
STRIPE_SECRET_KEY=sk_live_...`,
    howToTest: [
      "Open your production site and trigger an error: do you see a stack trace?",
      "Search your bundle in DevTools (Sources) for words like secret, sk_live or service_role.",
      "Check response headers in Burp: Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options.",
      "In AWS, run IAM Access Analyzer and check S3 Block Public Access on every bucket.",
      "In Supabase, confirm row-level security is enabled on every table."
    ],
    prevent: [
      "Use a repeatable, locked-down setup (infrastructure as code) for every environment.",
      "Turn off debug output and detailed errors in production.",
      "Never put secrets in NEXT_PUBLIC_ variables.",
      "Change or remove all default accounts and passwords.",
      "Add security headers, and keep CORS to the exact origins you need."
    ],
    practice: [
      { label: "PortSwigger: Information disclosure", url: "https://portswigger.net/web-security/information-disclosure" },
      { label: "PortSwigger: CORS labs", url: "https://portswigger.net/web-security/cors" }
    ],
    interview: {
      q: "A developer asks why their S3 bucket was flagged when the app code has no bugs. How do you explain it?",
      a: "Misconfiguration risks live in settings, not code. A bucket that allows public read or list exposes data to anyone who guesses the name. I'd enable Block Public Access, grant read only to the app's IAM role, serve files with presigned URLs, and add a check in CI or AWS Config so it can't regress."
    },
    quiz: {
      q: "Which of these is a security misconfiguration?",
      options: [
        "SQL built by joining strings",
        "A Stripe secret key in a NEXT_PUBLIC_ variable",
        "A user changing an ID in the URL",
        "An npm package with malware"
      ],
      answer: 1,
      why: "NEXT_PUBLIC_ variables are bundled into the browser JavaScript, so the secret is visible to everyone. It's a setting mistake, not a code bug."
    }
  },
  {
    code: "A03",
    slug: "software-supply-chain-failures",
    name: "Software Supply Chain Failures",
    oneLiner: "Danger arrives through the packages, tools and builds you trust.",
    analogy:
      "You cook a safe meal, but one ingredient from the shop was already poisoned. You didn't make the mistake, but it's still in your kitchen.",
    explanation:
      "A typical Next.js app pulls in hundreds of npm packages, plus GitHub Actions, Docker base images and build tools. If any of them is hijacked, typo-squatted (reactt instead of react), or abandoned with known bugs, the attacker runs code inside your build or your server. New in 2025, this expands the old \"vulnerable components\" category to the whole chain from code to deployment.",
    hotspot: "packages",
    actors: [A.attacker, A.npm, A.server],
    attackFlow: [
      { from: "attacker", to: "npm", text: "Takes over a small, popular package's maintainer account." },
      { from: "attacker", to: "npm", text: "Publishes a new patch version with a hidden postinstall script." },
      { from: "npm", to: "server", text: "Your build runs npm install and pulls the newest ^ version." },
      { from: "server", to: "attacker", text: "The script sends your .env secrets to the attacker.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "npm", text: "Publishes the malicious patch version." },
      { from: "npm", to: "server", text: "CI runs npm ci with a lockfile, so it installs the exact reviewed version." },
      { from: "server", to: "server", text: "Install scripts are off by default, and new versions wait for review." },
      { from: "server", to: "server", text: "Dependabot/Socket flags the change before anyone merges it.", tone: "good" }
    ],
    codeLang: "yaml",
    vulnerableCode: `# CI build  ❌
- run: npm install            # may pull newer, unreviewed versions
- uses: some-org/deploy@main  # action pinned to a moving branch

# package.json
"dependencies": { "left-padder": "^1.2.0" }  # unknown, typo-like name`,
    fixedCode: `# CI build  ✅
- run: npm ci --ignore-scripts   # exact lockfile versions, no install scripts
- run: npm audit --audit-level=high
- uses: some-org/deploy@3f1c9a7e…  # pinned to a full commit SHA

# .npmrc
ignore-scripts=true
# Plus: Dependabot or Renovate PRs, reviewed before merge`,
    howToTest: [
      "Run npm audit and npm outdated in each of your repos.",
      "List packages you don't recognise: npm ls --depth=0. Check each on npmjs.com (downloads, maintainers, last update).",
      "Check your GitHub Actions: are third-party actions pinned to a commit SHA?",
      "Scan your Docker images with Trivy or Docker Scout."
    ],
    prevent: [
      "Commit your lockfile and use npm ci in CI.",
      "Keep dependencies few, and check a package's health before adding it.",
      "Turn on Dependabot or Renovate, and review updates instead of auto-merging.",
      "Pin GitHub Actions and Docker base images to exact versions or digests.",
      "Generate an SBOM (a list of everything you ship) for important apps."
    ],
    practice: [
      { label: "OWASP NPM Security Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html" },
      { label: "GitHub: Security hardening for Actions", url: "https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions" }
    ],
    interview: {
      q: "How would you reduce supply chain risk for a team shipping a Next.js app?",
      a: "Lockfile plus npm ci, install scripts disabled where possible, automated dependency PRs with human review, npm audit or a tool like Socket in CI, actions and base images pinned to SHAs, least-privilege CI tokens, and an SBOM so we can answer \"are we affected?\" within minutes when the next big incident hits."
    },
    quiz: {
      q: "Why is pinning a GitHub Action to a commit SHA safer than @main?",
      options: [
        "It makes builds faster",
        "@main can change under you; a SHA can't",
        "SHAs are encrypted",
        "GitHub requires it"
      ],
      answer: 1,
      why: "If the action's repo is compromised, @main gets the new malicious code immediately. A commit SHA always points to the exact code you reviewed."
    }
  },
  {
    code: "A04",
    slug: "cryptographic-failures",
    name: "Cryptographic Failures",
    oneLiner: "Sensitive data isn't protected properly, in storage or in transit.",
    analogy:
      "You lock your diary, but with a lock everyone has the key to. Or you post a secret letter in a clear envelope.",
    explanation:
      "Passwords stored as plain text or with fast hashes like MD5 or SHA-1, data sent over plain HTTP, weak or hard-coded encryption keys, JWTs signed with a guessable secret, or sensitive data that simply didn't need to be kept. When a database leaks, good cryptography is what decides whether attackers get usable passwords or useless gibberish.",
    hotspot: "db",
    actors: [A.attacker, A.db],
    attackFlow: [
      { from: "attacker", to: "db", text: "Steals a database backup through some other bug." },
      { from: "db", to: "attacker", text: "Passwords are stored as unsalted MD5 hashes." },
      { from: "attacker", to: "attacker", text: "Cracks most of them in minutes on a gaming GPU." },
      { from: "attacker", to: "attacker", text: "Logs into victims' other accounts where they reused passwords.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "db", text: "Steals the same database backup." },
      { from: "db", to: "attacker", text: "Passwords are Argon2id or bcrypt hashes, each with its own salt." },
      { from: "attacker", to: "attacker", text: "Each guess is deliberately slow, so cracking would take years.", tone: "good" }
    ],
    codeLang: "ts",
    vulnerableCode: `// ❌ fast hash, no salt
import crypto from "crypto";
const hash = crypto.createHash("md5").update(password).digest("hex");

// ❌ guessable JWT secret, committed to git
jwt.sign(payload, "secret123");`,
    fixedCode: `// ✅ slow, salted password hashing
import argon2 from "argon2";
const hash = await argon2.hash(password);          // salt built in
const ok = await argon2.verify(hash, attempt);

// ✅ long random secret from a secrets manager
jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: "15m" });
// Use a managed auth provider (Supabase, Cognito, Auth.js) where you can`,
    howToTest: [
      "Look at how your apps store passwords. If you see md5, sha1 or sha256 on passwords, that's a finding.",
      "Search your repos for hard-coded secrets with gitleaks or trufflehog.",
      "Check that every page and API uses HTTPS and sends a Strict-Transport-Security header.",
      "Decode one of your JWTs at jwt.io: is the algorithm sensible, and does it expire?"
    ],
    prevent: [
      "Hash passwords with Argon2id or bcrypt. Never encrypt them, and never use MD5 or SHA for them.",
      "Use HTTPS everywhere, with HSTS.",
      "Keep keys in a secrets manager (AWS Secrets Manager, Vercel env vars), never in code.",
      "Don't store sensitive data you don't need.",
      "Don't invent your own crypto; use well-known libraries and managed auth."
    ],
    practice: [
      { label: "OWASP Password Storage Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html" },
      { label: "PortSwigger: JWT attacks", url: "https://portswigger.net/web-security/jwt" }
    ],
    interview: {
      q: "Why shouldn't you store passwords with SHA-256?",
      a: "SHA-256 is designed to be fast, so attackers can try billions of guesses a second. Password hashing should be deliberately slow and salted, like Argon2id or bcrypt, so a stolen database stays useless. And passwords should be hashed, not encrypted, because you never need to read them back."
    },
    quiz: {
      q: "What's the best way to store user passwords?",
      options: [
        "Encrypt them with AES",
        "Hash them with MD5",
        "Hash them with Argon2id or bcrypt",
        "Store them in a separate table"
      ],
      answer: 2,
      why: "Argon2id and bcrypt are slow and salted on purpose. Encryption can be reversed, and MD5 is far too fast."
    }
  },
  {
    code: "A05",
    slug: "injection",
    name: "Injection",
    oneLiner: "User input gets treated as a command instead of plain data.",
    analogy:
      "A form asks for your name, and you write: \"Bob. Also, give Bob the vault keys.\" A careless clerk reads the whole thing out as an instruction.",
    explanation:
      "Injection happens when input is pasted straight into something that runs it: a SQL query (SQL injection), an HTML page (cross-site scripting, XSS), a shell command, or now an LLM prompt (prompt injection). The fix is always the same idea: keep code and data separate. Use parameterised queries, let React escape output, and never build commands from strings.",
    hotspot: "server",
    actors: [A.attacker, A.server, A.db],
    attackFlow: [
      { from: "attacker", to: "server", text: "Types into the search box:  ' OR '1'='1" },
      { from: "server", to: "db", text: "Builds: SELECT * FROM users WHERE name = '' OR '1'='1'" },
      { from: "db", to: "db", text: "'1'='1' is always true, so the filter disappears." },
      { from: "db", to: "attacker", text: "Returns every user in the table.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "server", text: "Types the same  ' OR '1'='1" },
      { from: "server", to: "db", text: "Sends the query and the input separately: name = $1" },
      { from: "db", to: "db", text: "Treats the whole input as a plain name to look for." },
      { from: "db", to: "attacker", text: "No user has that odd name: zero results.", tone: "good" }
    ],
    codeLang: "ts",
    vulnerableCode: `// ❌ SQL injection: input glued into the query
const rows = await sql.unsafe(
  \`SELECT * FROM users WHERE name = '\${q}'\`
);

// ❌ XSS: rendering user HTML directly
<div dangerouslySetInnerHTML={{ __html: comment.body }} />`,
    fixedCode: `// ✅ parameterised query: data never becomes code
const rows = await sql\`SELECT * FROM users WHERE name = \${q}\`;
// (or Prisma / Supabase client query builders)

// ✅ React escapes text by default
<div>{comment.body}</div>
// If you truly need HTML, sanitise it first:
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(comment.body) }} />`,
    howToTest: [
      "Put a single quote ' into every input on a local copy. A database error means trouble.",
      "Try <img src=x onerror=alert(1)> in text fields that get shown back to other users.",
      "Search your code for dangerouslySetInnerHTML, sql.unsafe, $queryRawUnsafe, eval and exec.",
      "For AI features: hide an instruction in a document the model reads and see if it obeys."
    ],
    prevent: [
      "Use parameterised queries or an ORM for all database access.",
      "Let React render text. Avoid dangerouslySetInnerHTML, or sanitise with DOMPurify.",
      "Validate input with a schema (for example, Zod) on the server.",
      "Add a Content-Security-Policy header as a safety net against XSS.",
      "Treat LLM output as untrusted input too."
    ],
    practice: [
      { label: "PortSwigger: SQL injection", url: "https://portswigger.net/web-security/sql-injection" },
      { label: "PortSwigger: Cross-site scripting", url: "https://portswigger.net/web-security/cross-site-scripting" }
    ],
    interview: {
      q: "React escapes output. Can a React app still have XSS?",
      a: "Yes: through dangerouslySetInnerHTML, user-controlled href values like javascript: URLs, rendering markdown or LLM output as HTML, or server-rendered templates outside React. I'd sanitise any HTML with DOMPurify, validate URLs, and add a strict CSP as defence in depth."
    },
    quiz: {
      q: "What actually stops SQL injection?",
      options: [
        "Hiding error messages",
        "Parameterised queries",
        "Using HTTPS",
        "Removing quotes from input with a regex"
      ],
      answer: 1,
      why: "Parameterised queries send code and data separately, so input can never change the query. Filtering characters is easy to bypass."
    }
  },
  {
    code: "A06",
    slug: "insecure-design",
    name: "Insecure Design",
    oneLiner: "The plan itself was unsafe, before a single line of code.",
    analogy:
      "A bank builds a perfect vault door, but the design forgot that the back wall is drywall. Better bricklaying won't fix a bad blueprint.",
    explanation:
      "These flaws aren't typos in code; they're missing rules in the design. Examples: a coupon that can be reused endlessly, a password reset based on guessable security questions, no limit on how many accounts one person can create, or an AI agent given delete permissions it never needed. You catch these with threat modelling (for example, STRIDE) before building, and with abuse cases: \"How would someone misuse this feature?\"",
    hotspot: "server",
    actors: [A.attacker, A.server, A.db],
    attackFlow: [
      { from: "attacker", to: "server", text: "Applies coupon WELCOME50 at checkout." },
      { from: "server", to: "db", text: "Is the code valid? Yes. Discount applied." },
      { from: "attacker", to: "server", text: "Places 200 more orders with the same coupon." },
      { from: "server", to: "attacker", text: "The design never said \"once per customer\". Big losses.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "server", text: "Applies WELCOME50 on a second order." },
      { from: "server", to: "db", text: "Checks the redemptions table for this customer and coupon." },
      { from: "db", to: "server", text: "Already used (enforced by a unique database constraint)." },
      { from: "server", to: "attacker", text: "Coupon refused. The rule was designed in from the start.", tone: "good" }
    ],
    codeLang: "ts",
    vulnerableCode: `// ❌ The spec only said "apply a discount if the code is valid"
const coupon = await db.coupon.findUnique({ where: { code } });
if (coupon?.active) total = total * 0.5;`,
    fixedCode: `// ✅ Business rule designed in and enforced by the database
// schema: @@unique([couponId, customerId]) on Redemption
await db.$transaction(async (tx) => {
  const coupon = await tx.coupon.findUnique({ where: { code } });
  if (!coupon?.active || coupon.expiresAt < new Date()) throw new Error("Invalid");
  await tx.redemption.create({                 // fails if already used
    data: { couponId: coupon.id, customerId: session.userId },
  });
  total = total * 0.5;
});`,
    howToTest: [
      "For each feature, write \"abuse stories\": As an attacker, I want to… (reuse, repeat, skip a step).",
      "Try business steps out of order, twice, or at the same time (send the request in parallel with Burp Repeater).",
      "Threat-model your top app with STRIDE, as in your roadmap's Phase 2.",
      "Ask: what's the worst thing a legitimate user could do with this feature?"
    ],
    prevent: [
      "Threat-model new features before building them.",
      "Write security requirements and abuse cases next to user stories.",
      "Enforce business limits on the server and in the database (unique constraints, rate limits).",
      "Give every component, including AI agents, the least power it needs.",
      "Reuse proven secure patterns and libraries instead of inventing flows."
    ],
    practice: [
      { label: "PortSwigger: Business logic vulnerabilities", url: "https://portswigger.net/web-security/logic-flaws" },
      { label: "OWASP Threat Modeling Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html" }
    ],
    interview: {
      q: "How is insecure design different from an implementation bug?",
      a: "An implementation bug is a correct plan coded wrongly; a perfect fix in code solves it. Insecure design is a missing or wrong control in the plan itself, so flawless code still behaves unsafely. You catch design flaws earlier, through threat modelling, abuse cases and security requirements."
    },
    quiz: {
      q: "A one-time coupon can be used on unlimited orders, and the code does exactly what the spec says. Which risk is this?",
      options: ["Injection", "Insecure design", "Cryptographic failure", "Misconfiguration"],
      answer: 1,
      why: "The code matches the spec; the spec forgot the rule. That's a design flaw."
    }
  },
  {
    code: "A07",
    slug: "authentication-failures",
    name: "Authentication Failures",
    oneLiner: "The login process can be guessed, bypassed or hijacked.",
    analogy:
      "The front-door lock accepts unlimited guesses, never changes after someone moves out, and the key works forever.",
    explanation:
      "Weak spots include no limit on login attempts (credential stuffing with leaked passwords), weak password rules, no multi-factor option, password-reset links that never expire, session cookies that live forever or aren't invalidated on logout, and session IDs in URLs. Many teams avoid most of these by using a well-tested auth provider instead of building their own.",
    hotspot: "server",
    actors: [A.attacker, A.server],
    attackFlow: [
      { from: "attacker", to: "server", text: "Loads 1 million leaked email and password pairs." },
      { from: "attacker", to: "server", text: "Sends them to /api/login as fast as possible." },
      { from: "server", to: "server", text: "No rate limit, no MFA, no alert." },
      { from: "server", to: "attacker", text: "Thousands of real accounts taken over.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "server", text: "Starts sending leaked passwords to /api/login." },
      { from: "server", to: "server", text: "Rate limit: 5 tries per account and IP per 15 minutes." },
      { from: "server", to: "server", text: "Breached-password check, and MFA for sensitive accounts." },
      { from: "server", to: "attacker", text: "429 Too Many Requests. Takeovers stopped.", tone: "good" }
    ],
    codeLang: "ts",
    vulnerableCode: `// app/api/login/route.ts  ❌
export async function POST(req: Request) {
  const { email, password } = await req.json();
  const user = await db.user.findUnique({ where: { email } });
  if (!user) return Response.json({ error: "No such user" });   // leaks which emails exist
  if (!(await verify(user.hash, password)))
    return Response.json({ error: "Wrong password" });
  // session cookie that never expires
  return login(user, { maxAge: 60 * 60 * 24 * 365 * 10 });
}`,
    fixedCode: `// app/api/login/route.ts  ✅
export async function POST(req: Request) {
  const { email, password } = await req.json();
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const { success } = await ratelimit.limit(\`login:\${email}:\${ip}\`);
  if (!success) return new Response("Too many attempts", { status: 429 });

  const user = await db.user.findUnique({ where: { email } });
  const ok = user && (await verify(user.hash, password));
  if (!ok) return Response.json({ error: "Invalid email or password" }, { status: 401 });

  // short, HttpOnly, Secure, SameSite session; MFA if enabled
  return login(user, { maxAge: 60 * 60 * 8 });
}`,
    howToTest: [
      "Try 20 wrong passwords in a row on your own login. Does anything stop you?",
      "Compare error messages for a real vs fake email. Different messages leak which accounts exist.",
      "Log out, then replay an old request with the old cookie in Burp. Does it still work?",
      "Request two password-reset links. Does the first one still work? Does it ever expire?"
    ],
    prevent: [
      "Rate-limit login, signup and password reset.",
      "Offer MFA, and require it for admins.",
      "Use one generic error: \"Invalid email or password\".",
      "Use HttpOnly, Secure, SameSite cookies with sensible expiry, and invalidate them on logout.",
      "Prefer a proven auth provider (Supabase Auth, Cognito, Auth.js, Entra ID)."
    ],
    practice: [
      { label: "PortSwigger: Authentication labs", url: "https://portswigger.net/web-security/authentication" },
      { label: "OWASP Authentication Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html" }
    ],
    interview: {
      q: "What is credential stuffing, and how do you defend against it?",
      a: "Attackers replay username and password pairs leaked from other sites, betting on password reuse. Defences: rate limiting per account and IP, bot detection, checking passwords against breach lists, MFA, generic error messages, and alerting on spikes in failed logins."
    },
    quiz: {
      q: "Which error message is safest after a failed login?",
      options: [
        "\"No account with that email\"",
        "\"Password is wrong for this account\"",
        "\"Invalid email or password\"",
        "\"Account locked: 3 tries left\""
      ],
      answer: 2,
      why: "A single generic message doesn't reveal whether the email exists, which slows down attackers building target lists."
    }
  },
  {
    code: "A08",
    slug: "software-or-data-integrity-failures",
    name: "Software or Data Integrity Failures",
    oneLiner: "The app trusts code or data without checking it wasn't tampered with.",
    analogy:
      "A parcel arrives claiming to be from your bank, and you open it and follow its instructions without checking the seal or the sender.",
    explanation:
      "This is about trusting things you never verified: a webhook that could come from anyone, a script loaded from a CDN that might have been changed, an auto-update without a signature, or serialized data from the browser that the server blindly turns back into objects. The fix is to verify signatures and checksums before you trust.",
    hotspot: "server",
    actors: [A.attacker, A.server, A.db],
    attackFlow: [
      { from: "attacker", to: "server", text: "POSTs to /api/stripe-webhook pretending to be Stripe." },
      { from: "attacker", to: "server", text: "Body says: payment_succeeded for order 77." },
      { from: "server", to: "db", text: "Trusts it and marks order 77 as paid." },
      { from: "server", to: "attacker", text: "Free products. Nobody checked the sender.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "server", text: "POSTs a fake payment_succeeded event." },
      { from: "server", to: "server", text: "Verifies the Stripe-Signature header with the webhook secret." },
      { from: "server", to: "attacker", text: "Signature invalid: 400 Bad Request.", tone: "good" },
      { from: "server", to: "db", text: "Order stays unpaid. Only real Stripe events are accepted." }
    ],
    codeLang: "ts",
    vulnerableCode: `// app/api/stripe-webhook/route.ts  ❌
export async function POST(req: Request) {
  const event = await req.json();          // anyone can send this
  if (event.type === "payment_intent.succeeded") {
    await markPaid(event.data.object.metadata.orderId);
  }
  return new Response("ok");
}

<!-- ❌ CDN script with no integrity check -->
<script src="https://cdn.example.com/widget.js"></script>`,
    fixedCode: `// app/api/stripe-webhook/route.ts  ✅
export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;
  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }
  if (event.type === "payment_intent.succeeded") { /* … */ }
  return new Response("ok");
}

<!-- ✅ Subresource Integrity: browser refuses changed files -->
<script src="https://cdn.example.com/widget.js"
        integrity="sha384-…" crossorigin="anonymous"></script>`,
    howToTest: [
      "Send a hand-made webhook request to your own endpoint with curl or Burp. Is it accepted?",
      "Check every webhook handler for signature verification (Stripe, GitHub, Clerk, and so on).",
      "Look for third-party <script> tags without an integrity attribute.",
      "Check that the server never trusts prices, roles or IDs stored in client-editable cookies or local storage."
    ],
    prevent: [
      "Verify webhook signatures, every time.",
      "Use Subresource Integrity for third-party scripts, or self-host them.",
      "Sign and verify updates, builds and artifacts in your CI/CD pipeline.",
      "Never deserialize untrusted data into objects without validation.",
      "Protect the CI pipeline itself: limited permissions, reviewed changes."
    ],
    practice: [
      { label: "PortSwigger: Insecure deserialization", url: "https://portswigger.net/web-security/deserialization" },
      { label: "MDN: Subresource Integrity", url: "https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity" }
    ],
    interview: {
      q: "Your app gets payment confirmations from Stripe by webhook. What could go wrong, and how do you secure it?",
      a: "Anyone who finds the URL can send fake events, such as marking orders paid. I'd verify the Stripe signature on the raw body with the webhook secret, reject bad signatures, handle events idempotently so replays don't double-process, and ideally re-fetch the payment from Stripe's API before fulfilling."
    },
    quiz: {
      q: "What stops a fake 'payment succeeded' webhook?",
      options: [
        "Hiding the webhook URL",
        "Verifying the webhook signature",
        "Using POST instead of GET",
        "Logging the request"
      ],
      answer: 1,
      why: "Hidden URLs get found. A signature proves the event came from Stripe and wasn't changed."
    }
  },
  {
    code: "A09",
    slug: "security-logging-and-alerting-failures",
    name: "Security Logging and Alerting Failures",
    oneLiner: "An attack happens and nobody notices, because nothing was recorded or flagged.",
    analogy:
      "A shop has cameras, but nobody plugged them in, and the alarm isn't connected to anyone's phone. You find out about the break-in a month later.",
    explanation:
      "Breaches often go undetected for months. This risk covers not logging important security events (logins, failed logins, permission denials, admin actions), logs nobody reviews, no alerts on suspicious patterns, and the reverse problem: logging passwords, tokens or personal data. In 2025 the name stresses alerting: logs only help if someone is told when something looks wrong.",
    hotspot: "logs",
    actors: [A.attacker, A.server, A.logs],
    attackFlow: [
      { from: "attacker", to: "server", text: "Tries 50,000 passwords overnight." },
      { from: "server", to: "logs", text: "Nothing useful is recorded, or it sits in a file nobody reads." },
      { from: "attacker", to: "server", text: "Gets in and slowly downloads data for weeks." },
      { from: "logs", to: "logs", text: "The team learns about it from a customer complaint.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "server", text: "Starts trying passwords." },
      { from: "server", to: "logs", text: "Logs each failed login: user, IP, time (never the password)." },
      { from: "logs", to: "logs", text: "Alert rule: over 20 failures in 5 minutes." },
      { from: "logs", to: "server", text: "On-call gets paged, blocks the IP, and resets affected accounts.", tone: "good" }
    ],
    codeLang: "ts",
    vulnerableCode: `// ❌ no security events, or the wrong things logged
console.log("login", req.body);          // logs the password!
try { await doAdminThing(); } catch {}   // failures vanish silently`,
    fixedCode: `// ✅ structured security events, no secrets
logger.warn({
  event: "auth.login_failed",
  userEmailHash: hash(email),
  ip, userAgent, at: new Date().toISOString(),
});

logger.info({ event: "admin.user_role_changed", actor: session.userId, target, newRole });

// Ship logs to CloudWatch / Datadog / Sentry,
// with an alert: auth.login_failed > 20 in 5 min → page on-call`,
    howToTest: [
      "Fail to log in 10 times on your own app. Can you find those 10 events afterwards?",
      "Search your logs for passwords, tokens or full card numbers. They should never appear.",
      "Check that someone actually gets an alert for a suspicious spike, not just a log entry.",
      "Ask: if someone stole data yesterday, could we tell what they took?"
    ],
    prevent: [
      "Log security events: logins, failures, access denials, admin and permission changes.",
      "Use structured logs (JSON) sent to a central place, kept long enough to investigate.",
      "Never log secrets, passwords or tokens, and mask personal data.",
      "Set alerts on the events that matter, and make sure a person receives them.",
      "Practise: run a small incident drill (like Lab 5 in this hub)."
    ],
    practice: [
      { label: "OWASP Logging Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html" },
      { label: "AWS CloudTrail & CloudWatch alarms", url: "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudwatch-alarms-for-cloudtrail.html" }
    ],
    interview: {
      q: "What would you log for security in a web app, and what would you never log?",
      a: "Log authentication successes and failures, access-control denials, admin and permission changes, and high-value actions, with who, what, when and from where, in structured form, centrally, with alerts on anomalies. Never log passwords, session tokens, API keys or full payment data, and mask personal information."
    },
    quiz: {
      q: "Which of these should never appear in your logs?",
      options: [
        "A failed login event",
        "The IP address of a request",
        "A user's password",
        "An admin role change"
      ],
      answer: 2,
      why: "Logs get copied to many places and read by many people. Secrets in logs become a breach of their own."
    }
  },
  {
    code: "A10",
    slug: "mishandling-of-exceptional-conditions",
    name: "Mishandling of Exceptional Conditions",
    oneLiner: "When something goes wrong, the app fails in an unsafe way.",
    analogy:
      "A power cut hits the building, and the electronic doors all unlock, instead of staying locked.",
    explanation:
      "New in 2025. Errors, timeouts and unexpected input will happen; what matters is how the app reacts. Unsafe reactions include \"failing open\" (the permission service times out, so access is allowed), leaking stack traces and database details in error messages, half-finished transactions that leave data in a broken state, and crashes that can be triggered on purpose to take the app down.",
    hotspot: "server",
    actors: [A.attacker, A.server, A.thirdparty],
    attackFlow: [
      { from: "attacker", to: "server", text: "Sends a huge, malformed request to an admin endpoint." },
      { from: "server", to: "thirdparty", text: "Calls the permissions service, which times out." },
      { from: "server", to: "server", text: "catch block: \"if the check fails, just allow it\"." },
      { from: "server", to: "attacker", text: "Admin action runs, plus a stack trace with internal details.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "server", text: "Sends the same malformed request." },
      { from: "server", to: "server", text: "Schema validation rejects it early, with a size limit." },
      { from: "server", to: "thirdparty", text: "If the permission check errors or times out, it is treated as \"deny\"." },
      { from: "server", to: "attacker", text: "Generic error with a reference ID. Details go to logs only.", tone: "good" }
    ],
    codeLang: "ts",
    vulnerableCode: `// ❌ fails open and leaks internals
let allowed = true;
try {
  allowed = await permissions.check(session.userId, "admin");
} catch (err) {
  // service down? don't block people…
}
if (allowed) await deleteUser(id);

catch (err) {
  return Response.json({ error: err.stack }, { status: 500 });
}`,
    fixedCode: `// ✅ fails closed, generic errors
let allowed = false;
try {
  allowed = await permissions.check(session.userId, "admin");
} catch (err) {
  logger.error({ event: "authz.check_failed", err });
  allowed = false;                       // deny on any error
}
if (!allowed) return new Response("Forbidden", { status: 403 });

catch (err) {
  const ref = crypto.randomUUID();
  logger.error({ ref, err });            // full detail stays in logs
  return Response.json({ error: "Something went wrong", ref }, { status: 500 });
}`,
    howToTest: [
      "Send empty, huge, wrong-type and malformed JSON to your APIs. Do you get stack traces back?",
      "Make a dependency fail on a local copy (stop the database or auth service). Does access fail closed?",
      "Interrupt a multi-step action halfway (for example, payment then order). Is the data left consistent?",
      "Check your Next.js error.tsx and API error handlers for leaked details."
    ],
    prevent: [
      "Fail closed: any error in a security check means deny.",
      "Show users generic errors with a reference ID; keep details in logs.",
      "Validate input early with schemas and size limits.",
      "Use database transactions so multi-step changes are all-or-nothing.",
      "Set timeouts, and handle every rejected promise, so errors don't vanish."
    ],
    practice: [
      { label: "OWASP Error Handling Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html" },
      { label: "PortSwigger: Information disclosure via errors", url: "https://portswigger.net/web-security/information-disclosure" }
    ],
    interview: {
      q: "What does \"fail closed\" mean, and where does it matter most?",
      a: "Fail closed means that when a security control errors or can't decide, the system denies access instead of allowing it. It matters most in authorization checks, payment and fraud checks, and AI-agent tool policies: an outage should cause inconvenience, not a breach."
    },
    quiz: {
      q: "The permission service times out during an admin request. What should happen?",
      options: [
        "Allow it, to avoid annoying users",
        "Deny it and log the error",
        "Retry forever",
        "Show the stack trace so admins can debug"
      ],
      answer: 1,
      why: "Security checks must fail closed. An outage should never turn into open access."
    }
  }
];

export const OWASP_HOTSPOTS: Hotspot[] = [
  { id: "browser", label: "Browser", detail: "React UI, cookies, scripts", fallback: "Mostly via A05 (XSS), A07 (cookies) and A08 (scripts)" },
  { id: "server", label: "Next.js server", detail: "API routes, server actions, auth" },
  { id: "db", label: "Database", detail: "Users, passwords, records" },
  { id: "packages", label: "Packages & CI", detail: "npm, GitHub Actions, Docker" },
  { id: "cloud", label: "Cloud config", detail: "S3, IAM, env vars, headers" },
  { id: "logs", label: "Logs & alerts", detail: "CloudWatch, Sentry, on-call" }
];
