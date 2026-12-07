// OWASP API Security Top 10:2023 cheat sheet content.
// Category names and order match https://owasp.org/www-project-api-security/

import { ACTORS as A, type Hotspot, type OwaspRisk } from "./owasp";

export const API_RISKS: OwaspRisk[] = [
  {
    code: "API1",
    slug: "bola",
    name: "Broken Object Level Authorization",
    oneLiner: "Change an object's ID in an API call and get someone else's data.",
    analogy:
      "A coat check gives you ticket 41. You hand over ticket 42 instead, and the attendant gives you a stranger's coat without asking whether it's yours.",
    explanation:
      "BOLA (also called IDOR) is the API version of broken access control, and it's the most common serious API bug. APIs expose IDs everywhere: /orders/1001, /users/57/messages. If the server checks that you are logged in but not that the object belongs to you, anyone can walk through other people's data by changing numbers, or by trying IDs leaked elsewhere. Random IDs (UUIDs) make guessing harder but are not a fix; only an ownership check is.",
    hotspot: "endpoints",
    actors: [A.attacker, A.api, A.db],
    attackFlow: [
      { from: "attacker", to: "api", text: "Logs in to the mobile app and calls GET /api/orders/1001 (their own order)." },
      { from: "attacker", to: "api", text: "Writes a small script that calls /api/orders/1002, 1003, 1004 …" },
      { from: "api", to: "db", text: "For each ID: SELECT * FROM orders WHERE id = :id" },
      { from: "db", to: "attacker", text: "Thousands of strangers' names, addresses and orders downloaded.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "api", text: "Calls GET /api/orders/1002." },
      { from: "api", to: "db", text: "SELECT * FROM orders WHERE id = 1002 AND customer_id = <from session>" },
      { from: "db", to: "api", text: "No match: that order belongs to someone else." },
      { from: "api", to: "attacker", text: "404 Not Found, and the burst of 404s triggers an alert.", tone: "good" }
    ],
    codeLang: "ts",
    vulnerableCode: `// app/api/orders/[id]/route.ts  ❌
export async function GET(_req: Request, { params }) {
  await requireSession();                       // logged in? fine.
  const order = await db.order.findUnique({ where: { id: params.id } });
  return Response.json(order);
}`,
    fixedCode: `// app/api/orders/[id]/route.ts  ✅
export async function GET(_req: Request, { params }) {
  const session = await requireSession();
  const order = await db.order.findFirst({
    where: { id: params.id, customerId: session.userId },  // ownership
  });
  if (!order) return new Response("Not found", { status: 404 });
  return Response.json(order);
}`,
    howToTest: [
      "Make two accounts. Capture every API call with an ID while using account A.",
      "Replay each call in Burp Repeater with account B's IDs (try URL, body, headers and GraphQL variables).",
      "Look for IDs in places people forget: file downloads, exports, websockets, PDF invoice links.",
      "The Autorize extension in Burp can replay all requests as a second user automatically."
    ],
    prevent: [
      "Check ownership or tenancy on every endpoint that takes an object ID.",
      "Read the user from the session or token, never from the request.",
      "Use one shared authorization helper or policy layer (or database row-level security).",
      "Use random IDs as an extra layer, never as the only protection.",
      "Write automated tests that call endpoints as the wrong user."
    ],
    practice: [
      { label: "PortSwigger: Access control (IDOR) labs", url: "https://portswigger.net/web-security/access-control/idor" },
      { label: "OWASP: API1:2023 BOLA", url: "https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/" }
    ],
    interview: {
      q: "We switched our IDs from integers to UUIDs. Are we safe from BOLA now?",
      a: "No. UUIDs make guessing harder, but IDs still leak through URLs, logs, shared links and other API responses. The real fix is an authorization check on every request that confirms the object belongs to the caller's user or tenant, ideally centralised and covered by tests."
    },
    quiz: {
      q: "What's the real fix for BOLA?",
      options: ["Use UUIDs instead of numbers", "Check that the object belongs to the caller", "Require HTTPS", "Rate limit the endpoint"],
      answer: 1,
      why: "Only an ownership check stops it. UUIDs and rate limits just slow attackers down."
    }
  },
  {
    code: "API2",
    slug: "broken-authentication",
    name: "Broken Authentication",
    oneLiner: "The API's way of proving who you are can be faked, guessed or skipped.",
    analogy:
      "A security guard who accepts any badge that looks roughly right, never checks the expiry date, and lets you try badge numbers all day.",
    explanation:
      "APIs authenticate with tokens (JWTs, API keys, session cookies). Things go wrong when tokens aren't properly verified (for example, accepting a JWT with alg: none or not checking the signature), never expire, are sent in URLs, or when login, password-reset or OTP endpoints have no rate limits. Mobile and partner APIs are often forgotten and left weaker than the website.",
    hotspot: "gateway",
    actors: [A.attacker, A.api],
    attackFlow: [
      { from: "attacker", to: "attacker", text: "Decodes their own JWT: {\"sub\":\"57\",\"role\":\"user\"}." },
      { from: "attacker", to: "attacker", text: "Edits it to role: admin and sets the algorithm to none (no signature)." },
      { from: "attacker", to: "api", text: "Sends the forged token to /api/admin/users." },
      { from: "api", to: "attacker", text: "The API only decoded the token, never verified it. Admin access granted.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "api", text: "Sends the forged, unsigned token." },
      { from: "api", to: "api", text: "Verifies the signature with the expected key and allowed algorithm (RS256 only)." },
      { from: "api", to: "api", text: "Also checks expiry, issuer and audience." },
      { from: "api", to: "attacker", text: "401 Unauthorized. Forged tokens go nowhere.", tone: "good" }
    ],
    codeLang: "ts",
    vulnerableCode: `// ❌ decode is NOT verify
import { decodeJwt } from "jose";
const claims = decodeJwt(token);          // trusts whatever the client sent
if (claims.role === "admin") allowAdmin();`,
    fixedCode: `// ✅ verify signature, algorithm, expiry, issuer, audience
import { jwtVerify, createRemoteJWKSet } from "jose";
const JWKS = createRemoteJWKSet(new URL("https://auth.example.com/.well-known/jwks.json"));

const { payload } = await jwtVerify(token, JWKS, {
  algorithms: ["RS256"],
  issuer: "https://auth.example.com",
  audience: "orders-api",
});                                        // throws if anything is off`,
    howToTest: [
      "Install the JWT Editor extension in Burp. Change claims, remove the signature, try alg: none.",
      "Call each endpoint with no token, an expired token and a token from another environment.",
      "Hammer login, OTP and password-reset endpoints: is there a rate limit?",
      "Check whether tokens or API keys appear in URLs (they end up in logs)."
    ],
    prevent: [
      "Always verify tokens (signature, algorithm, expiry, issuer, audience), never just decode them.",
      "Use a standard identity provider rather than writing your own token logic.",
      "Rate-limit and lock out on login, OTP and reset endpoints.",
      "Keep access tokens short-lived; rotate and revoke refresh tokens.",
      "Protect every API the same way, including mobile, partner and internal ones."
    ],
    practice: [
      { label: "PortSwigger: JWT attacks", url: "https://portswigger.net/web-security/jwt" },
      { label: "OWASP: API2:2023 Broken Authentication", url: "https://owasp.org/API-Security/editions/2023/en/0xa2-broken-authentication/" }
    ],
    interview: {
      q: "What would you check when reviewing an API's JWT handling?",
      a: "That the token is verified, not just decoded; the algorithm is pinned so alg:none or algorithm-confusion attacks fail; expiry, issuer and audience are checked; keys come from a proper JWKS or secret store; tokens are short-lived with revocable refresh tokens; and tokens never travel in URLs."
    },
    quiz: {
      q: "Code calls decodeJwt(token) and trusts the role inside. What's wrong?",
      options: ["Nothing, JWTs are encrypted", "Decoding doesn't check the signature, so anyone can forge it", "It should use cookies", "The role should be uppercase"],
      answer: 1,
      why: "JWTs are only signed, not secret. Without verifying the signature, an attacker can write any claims they like."
    }
  },
  {
    code: "API3",
    slug: "bopla",
    name: "Broken Object Property Level Authorization",
    oneLiner: "You can see or change fields of an object you shouldn't, like isAdmin or price.",
    analogy:
      "You're allowed to update your own address at the bank, so you also slip in a new line on the form saying \"balance: $1,000,000\", and the clerk copies it all into the system.",
    explanation:
      "This combines two older problems. Excessive data exposure: the API returns the whole database object (password hash, internal notes, other people's emails) and trusts the front end to hide fields. Mass assignment: the API takes the whole request body and saves it, so a user can add fields like role, isVerified or accountBalance that the form never showed.",
    hotspot: "endpoints",
    actors: [A.attacker, A.api, A.db],
    attackFlow: [
      { from: "attacker", to: "api", text: "Updates their profile: PATCH /api/me {\"name\":\"Ade\"}." },
      { from: "attacker", to: "api", text: "Adds an extra field: {\"name\":\"Ade\", \"role\":\"admin\"}." },
      { from: "api", to: "db", text: "db.user.update({ data: req.body }) saves every field it was sent." },
      { from: "db", to: "attacker", text: "The attacker is now an admin.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "api", text: "Sends {\"name\":\"Ade\", \"role\":\"admin\"}." },
      { from: "api", to: "api", text: "Validates with a strict schema that only allows name and avatar." },
      { from: "api", to: "db", text: "Saves only the allowed fields." },
      { from: "api", to: "attacker", text: "Returns a trimmed public profile. Role unchanged.", tone: "good" }
    ],
    codeLang: "ts",
    vulnerableCode: `// ❌ mass assignment + over-sharing
export async function PATCH(req: Request) {
  const session = await requireSession();
  const body = await req.json();
  const user = await db.user.update({ where: { id: session.userId }, data: body });
  return Response.json(user);            // includes passwordHash, role, notes…
}`,
    fixedCode: `// ✅ allow-list input and output
import { z } from "zod";
const UpdateMe = z.object({ name: z.string().max(80), avatarUrl: z.string().url().optional() }).strict();

export async function PATCH(req: Request) {
  const session = await requireSession();
  const data = UpdateMe.parse(await req.json());        // rejects unknown fields
  const user = await db.user.update({
    where: { id: session.userId }, data,
    select: { id: true, name: true, avatarUrl: true },    // only public fields
  });
  return Response.json(user);
}`,
    howToTest: [
      "Compare what the API returns with what the screen shows. Extra fields are a finding.",
      "Add fields to update requests: role, isAdmin, verified, balance, ownerId, price.",
      "Check GET responses of list endpoints for other users' private fields.",
      "Look in your JS bundle or API docs for field names you're not meant to change."
    ],
    prevent: [
      "Validate request bodies with strict schemas (Zod, Pydantic) that list allowed fields.",
      "Never pass req.body straight into an ORM update or create.",
      "Return explicit response objects or DTOs, not whole database rows.",
      "Decide per field who can read it and who can change it.",
      "Don't rely on the front end to hide data."
    ],
    practice: [
      { label: "PortSwigger: Mass assignment (API testing)", url: "https://portswigger.net/web-security/api-testing/lab-exploiting-mass-assignment-vulnerability" },
      { label: "OWASP Mass Assignment Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html" }
    ],
    interview: {
      q: "What is mass assignment and how do you prevent it in a Node or Python API?",
      a: "It's when the API binds every field in the request to a model, so users can set fields they shouldn't, like role or balance. Prevent it with strict allow-list schemas (Zod or Pydantic with extra fields forbidden), explicit DTOs for both input and output, and tests that send unexpected fields."
    },
    quiz: {
      q: "Which line is the mass assignment bug?",
      options: ["select: { id: true, name: true }", "db.user.update({ data: req.body })", "z.object({...}).strict()", "requireSession()"],
      answer: 1,
      why: "Passing the raw body to the database lets users write any field, including ones they shouldn't."
    }
  },
  {
    code: "API4",
    slug: "unrestricted-resource-consumption",
    name: "Unrestricted Resource Consumption",
    oneLiner: "Nothing stops callers from using too much: requests, data, CPU, SMS or money.",
    analogy:
      "An all-you-can-eat buffet with no time limit, no plate limit, and one guest who brings a moving truck.",
    explanation:
      "Every API call costs something: CPU, memory, database time, bandwidth, or real money for SMS, email, AI tokens or third-party lookups. Without limits on rate, page size, file size, query complexity and spend, one attacker (or one buggy client) can take the service down or run up a huge bill. This matters even more for AI features, where each call can cost real money.",
    hotspot: "gateway",
    actors: [A.attacker, A.api, A.thirdparty],
    attackFlow: [
      { from: "attacker", to: "api", text: "Finds POST /api/send-verification-sms with no limit." },
      { from: "attacker", to: "api", text: "Scripts 100,000 calls to premium-rate phone numbers they control." },
      { from: "api", to: "thirdparty", text: "Your SMS provider sends every message and bills you for each." },
      { from: "thirdparty", to: "attacker", text: "Attacker earns money; you get a five-figure bill.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "api", text: "Starts the same script." },
      { from: "api", to: "api", text: "Rate limit: 3 SMS per number per hour, 10 per IP, plus CAPTCHA." },
      { from: "api", to: "api", text: "Daily spend cap and alert on the SMS provider account." },
      { from: "api", to: "attacker", text: "429 Too Many Requests after the third try.", tone: "good" }
    ],
    codeLang: "ts",
    vulnerableCode: `// ❌ no limits anywhere
export async function GET(req: Request) {
  const limit = Number(new URL(req.url).searchParams.get("limit"));  // ?limit=1000000
  return Response.json(await db.product.findMany({ take: limit }));
}`,
    fixedCode: `// ✅ cap sizes, rate-limit callers, cap spend
const MAX_PAGE = 100;
export async function GET(req: Request) {
  const { success } = await ratelimit.limit(clientKey(req));
  if (!success) return new Response("Slow down", { status: 429 });

  const raw = Number(new URL(req.url).searchParams.get("limit") ?? 20);
  const take = Math.min(Math.max(raw || 20, 1), MAX_PAGE);
  return Response.json(await db.product.findMany({ take }));
}
// Also: body size limits, upload limits, query timeouts,
// GraphQL depth/complexity limits, and provider spend caps.`,
    howToTest: [
      "Try huge page sizes (?limit=100000) and big uploads on a local copy.",
      "Send the same request 50 times quickly with Burp Intruder. Do you ever get a 429?",
      "Find endpoints that trigger costs: SMS, email, AI calls, PDF generation, image processing.",
      "For GraphQL, try deeply nested queries and batches of many queries in one request."
    ],
    prevent: [
      "Rate-limit per user, per IP and per expensive action.",
      "Cap page sizes, file sizes, request body sizes and query complexity.",
      "Set timeouts on database queries and outgoing calls.",
      "Set spend limits and billing alerts with every paid provider (SMS, AI, cloud).",
      "Use an API gateway or WAF for global limits."
    ],
    practice: [
      { label: "OWASP: API4:2023 Unrestricted Resource Consumption", url: "https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/" },
      { label: "PortSwigger: GraphQL API vulnerabilities", url: "https://portswigger.net/web-security/graphql" }
    ],
    interview: {
      q: "How would you protect an endpoint that calls a paid LLM API?",
      a: "Authenticate callers, rate-limit per user and per IP, cap input and output token sizes, set a per-user and global daily budget with alerts, cache repeat answers, add timeouts, and monitor cost per user so abuse shows up quickly."
    },
    quiz: {
      q: "Which is NOT a resource-consumption control?",
      options: ["Max page size", "Rate limiting", "Provider spend cap", "Hashing passwords with bcrypt"],
      answer: 3,
      why: "bcrypt protects stored passwords. The others limit how much a caller can consume."
    }
  },
  {
    code: "API5",
    slug: "bfla",
    name: "Broken Function Level Authorization",
    oneLiner: "A normal user can call admin-only actions just by finding the endpoint.",
    analogy:
      "The staff-only door has a sign, but no lock. Customers can't see it from the shop floor, but anyone who finds it can walk in.",
    explanation:
      "BOLA is about which records you can reach; BFLA is about which actions you can perform. Admin endpoints like DELETE /api/users/:id or /api/admin/export often only check \"is logged in\", relying on the admin button being hidden in the UI. Attackers find these endpoints in JavaScript bundles, API docs, or by guessing (change GET to DELETE, or /api/user to /api/admin).",
    hotspot: "endpoints",
    actors: [A.attacker, A.api, A.db],
    attackFlow: [
      { from: "attacker", to: "attacker", text: "Searches the app's JavaScript and finds \"/api/admin/users/export\"." },
      { from: "attacker", to: "api", text: "Calls it with their normal user session." },
      { from: "api", to: "db", text: "Only checked \"logged in\", so it exports all users." },
      { from: "api", to: "attacker", text: "Full customer list downloaded by a regular user.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "api", text: "Calls /api/admin/users/export as a normal user." },
      { from: "api", to: "api", text: "Admin routes sit behind a shared requireRole(\"admin\") check." },
      { from: "api", to: "attacker", text: "403 Forbidden.", tone: "good" },
      { from: "api", to: "api", text: "The denied admin call is logged and alerted on." }
    ],
    codeLang: "ts",
    vulnerableCode: `// app/api/admin/users/export/route.ts  ❌
export async function GET() {
  await requireSession();          // the admin button is hidden in React… that's it
  return csv(await db.user.findMany());
}`,
    fixedCode: `// lib/auth.ts
export async function requireRole(role: "admin" | "support") {
  const s = await requireSession();
  if (!s.roles.includes(role)) throw new HttpError(403, "Forbidden");
  return s;
}

// app/api/admin/users/export/route.ts  ✅
export async function GET() {
  await requireRole("admin");
  return csv(await db.user.findMany({ select: { id: true, email: true } }));
}`,
    howToTest: [
      "Search your JS bundles and API docs for admin, internal, export, debug endpoints.",
      "Call each as a normal user, and try changing the HTTP method (GET → PUT/DELETE).",
      "Try /api/v1/admin when /api/v2/admin is protected (old versions are often weaker).",
      "Use Autorize in Burp: browse as admin, and it replays everything as a low-privilege user."
    ],
    prevent: [
      "Deny by default: every route needs an explicit role or permission.",
      "Group admin functions under one path with one shared role check.",
      "Never rely on hidden buttons or menus for security.",
      "Check method-level permissions, not just the path.",
      "Test every privileged action with a low-privilege account in CI."
    ],
    practice: [
      { label: "PortSwigger: Access control (vertical privilege escalation)", url: "https://portswigger.net/web-security/access-control" },
      { label: "OWASP: API5:2023 BFLA", url: "https://owasp.org/API-Security/editions/2023/en/0xa5-broken-function-level-authorization/" }
    ],
    interview: {
      q: "What's the difference between BOLA and BFLA?",
      a: "BOLA is horizontal: the right kind of user reaching someone else's object, like another customer's order. BFLA is vertical: a user performing an action reserved for a higher role, like calling an admin delete endpoint. Both need server-side checks, one on the object, the other on the function."
    },
    quiz: {
      q: "A regular user calls DELETE /api/users/9 and it works. Which risk is this mainly?",
      options: ["BOLA", "BFLA", "SSRF", "Misconfiguration"],
      answer: 1,
      why: "Deleting users is an admin function. A normal user reaching it is broken function level authorization."
    }
  },
  {
    code: "API6",
    slug: "sensitive-business-flows",
    name: "Unrestricted Access to Sensitive Business Flows",
    oneLiner: "A legitimate feature is abused at machine speed: buying out stock, spamming sign-ups, farming referrals.",
    analogy:
      "A bakery allows one free sample per visit. A bot walks in and out ten thousand times a minute.",
    explanation:
      "Each request is technically allowed; the harm comes from automation and scale. Scalpers buying limited stock, bots creating fake accounts for sign-up bonuses, mass reservations that are never paid, or comment spam. The fix is about the business: identify which flows are valuable, then add friction for machines (device fingerprints, CAPTCHA, human checks, limits per person) without annoying real users.",
    hotspot: "business",
    actors: [A.attacker, A.api, A.db],
    attackFlow: [
      { from: "attacker", to: "api", text: "Bot creates 5,000 accounts with throwaway emails." },
      { from: "attacker", to: "api", text: "Each account uses a referral code to earn a $10 credit." },
      { from: "api", to: "db", text: "Every request is valid, so credits are granted." },
      { from: "db", to: "attacker", text: "$50,000 in free credit, then cashed out.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "api", text: "Bot starts mass sign-ups." },
      { from: "api", to: "api", text: "Bot detection, phone or ID verification before credits unlock." },
      { from: "api", to: "api", text: "Credits only pay out after a real first purchase; limits per device and card." },
      { from: "api", to: "attacker", text: "Fake accounts earn nothing. Real users barely notice.", tone: "good" }
    ],
    codeLang: "ts",
    vulnerableCode: `// ❌ credit granted the moment an account exists
await db.credit.create({ data: { userId: newUser.id, amount: 10, reason: "referral" } });`,
    fixedCode: `// ✅ value is released only after real, verified activity
await db.pendingReward.create({ data: { userId: newUser.id, referrerId, amount: 10 } });

// later, in the order-paid webhook:
if (order.isFirstPaid && (await riskScore(order)) < 0.5 && (await rewardsForDevice(order.deviceId)) < 2) {
  await releaseReward(order.userId);
}`,
    howToTest: [
      "List your app's most valuable flows: sign-up bonuses, purchases, bookings, invites, comments.",
      "Ask: what if a bot did this 10,000 times? Is there anything stopping it?",
      "Script a flow 20 times quickly on a local copy and see what limits trigger.",
      "Check whether rewards can be earned before money or verification changes hands."
    ],
    prevent: [
      "Identify business-critical flows during design and threat modelling.",
      "Add bot detection and human checks on those flows.",
      "Limit per person, device, payment method and address, not just per IP.",
      "Delay rewards until a real, verified action happens.",
      "Monitor for unusual volume on each flow."
    ],
    practice: [
      { label: "PortSwigger: Business logic vulnerabilities", url: "https://portswigger.net/web-security/logic-flaws" },
      { label: "OWASP Automated Threats to Web Applications", url: "https://owasp.org/www-project-automated-threats-to-web-applications/" }
    ],
    interview: {
      q: "How is this different from rate limiting?",
      a: "Rate limits cap requests per client, but business-flow abuse often uses many accounts, IPs and devices at a normal pace. You need flow-specific controls: limits per real-world identity, bot detection, verification steps and delayed rewards, chosen by how valuable and abusable each flow is."
    },
    quiz: {
      q: "Bots buy all the concert tickets in seconds. Each request is valid. Which risk?",
      options: ["Unrestricted access to sensitive business flows", "Broken authentication", "SSRF", "Improper inventory management"],
      answer: 0,
      why: "The feature works as coded; the problem is automated abuse of a valuable flow."
    }
  },
  {
    code: "API7",
    slug: "ssrf",
    name: "Server Side Request Forgery",
    oneLiner: "The attacker makes your server fetch a URL, often one inside your private network.",
    analogy:
      "You ask the office receptionist to fetch a document from \"the filing room\". They have a key to every room, so they fetch from the CEO's safe instead, because you wrote that address.",
    explanation:
      "Many features fetch URLs: link previews, \"import from URL\", webhooks, image resizing, PDF generation. If the server fetches whatever URL a user gives, the attacker can point it at things only the server can reach, like the cloud metadata service (169.254.169.254) that hands out credentials, internal admin panels or databases. In cloud environments, SSRF often leads straight to stolen AWS keys.",
    hotspot: "outbound",
    actors: [A.attacker, A.server, A.internal],
    attackFlow: [
      { from: "attacker", to: "server", text: "Uses the link-preview feature with url=http://169.254.169.254/latest/meta-data/iam/…" },
      { from: "server", to: "internal", text: "The server fetches it from inside the cloud network." },
      { from: "internal", to: "server", text: "The metadata service returns temporary AWS credentials." },
      { from: "server", to: "attacker", text: "The preview shows the keys. Attacker now acts as your server in AWS.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "server", text: "Submits the metadata URL." },
      { from: "server", to: "server", text: "Resolves DNS and blocks private, loopback and link-local IPs; only http(s) allowed." },
      { from: "server", to: "attacker", text: "Rejected: \"URL not allowed\".", tone: "good" },
      { from: "server", to: "internal", text: "Defence in depth: IMDSv2 required and egress firewall rules." }
    ],
    codeLang: "ts",
    vulnerableCode: `// ❌ fetch whatever the user asks for
export async function POST(req: Request) {
  const { url } = await req.json();
  const html = await (await fetch(url)).text();
  return Response.json(parsePreview(html));
}`,
    fixedCode: `// ✅ validate scheme and destination before fetching
import { lookup } from "node:dns/promises";
import ipaddr from "ipaddr.js";

async function assertPublicUrl(raw: string) {
  const u = new URL(raw);
  if (!["http:", "https:"].includes(u.protocol)) throw new Error("Bad scheme");
  const { address } = await lookup(u.hostname);
  if (ipaddr.parse(address).range() !== "unicast") throw new Error("Private address");
  return u;
}
// Fetch with redirects off (or re-check each hop), a timeout and a size limit.
// In AWS: require IMDSv2, and restrict outbound traffic from app servers.`,
    howToTest: [
      "Find every feature that takes a URL or hostname: previews, imports, webhooks, avatars from URL.",
      "Point it at http://127.0.0.1, http://localhost:3000 and http://169.254.169.254 on a local or test setup.",
      "Use Burp Collaborator (Pro) or a request bin to see whether the server calls out at all.",
      "Try redirects: a public URL that redirects to an internal one."
    ],
    prevent: [
      "Allow-list domains where possible, instead of fetching anything.",
      "Block private, loopback and link-local addresses after DNS resolution.",
      "Disable or re-validate redirects; set timeouts and size limits.",
      "Require IMDSv2 on EC2, and restrict outbound network traffic.",
      "Never return raw fetched responses to the user."
    ],
    practice: [
      { label: "PortSwigger: SSRF labs", url: "https://portswigger.net/web-security/ssrf" },
      { label: "OWASP SSRF Prevention Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html" }
    ],
    interview: {
      q: "Why is SSRF especially dangerous in AWS, and what mitigates it?",
      a: "The instance metadata service at 169.254.169.254 can hand out the instance role's temporary credentials, so an SSRF can become full AWS access. Mitigations: require IMDSv2 (session tokens, hop limit 1), least-privilege instance roles, URL allow-lists, blocking private ranges after DNS resolution, and egress controls."
    },
    quiz: {
      q: "Which URL is the classic SSRF target in AWS?",
      options: ["https://aws.amazon.com", "http://169.254.169.254", "https://s3.amazonaws.com", "http://example.com"],
      answer: 1,
      why: "169.254.169.254 is the instance metadata service, reachable only from inside the machine, and it can return credentials."
    }
  },
  {
    code: "API8",
    slug: "api-security-misconfiguration",
    name: "Security Misconfiguration",
    oneLiner: "Settings around the API leave it exposed: open CORS, verbose errors, missing TLS or headers.",
    analogy:
      "A secure building where the loading-bay door is propped open and the alarm panel still uses the factory PIN.",
    explanation:
      "APIs have lots of settings: CORS, TLS, HTTP methods, error handling, caching, cloud permissions and API gateway rules. Common mistakes: CORS that reflects any origin with credentials allowed, stack traces in error responses, unneeded methods like TRACE enabled, sensitive responses cached by a CDN, and debug or GraphQL introspection left on in production.",
    hotspot: "gateway",
    actors: [A.victim, A.attacker, A.api],
    attackFlow: [
      { from: "victim", to: "attacker", text: "A logged-in user visits the attacker's website." },
      { from: "attacker", to: "api", text: "Hidden script calls api.yourapp.com/me with the user's cookies." },
      { from: "api", to: "api", text: "CORS reflects any Origin and allows credentials." },
      { from: "api", to: "attacker", text: "The browser lets the attacker's page read the user's private data.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "victim", to: "attacker", text: "User visits the attacker's site." },
      { from: "attacker", to: "api", text: "Script calls /me with cookies." },
      { from: "api", to: "api", text: "CORS allows only https://app.yourapp.com; cookies are SameSite=Lax." },
      { from: "api", to: "attacker", text: "The browser blocks the attacker from reading the response.", tone: "good" }
    ],
    codeLang: "ts",
    vulnerableCode: `// ❌ reflects any origin, with credentials
headers.set("Access-Control-Allow-Origin", req.headers.get("origin") ?? "*");
headers.set("Access-Control-Allow-Credentials", "true");

// ❌ errors leak internals
catch (e) { return Response.json({ error: e.stack, query: sql }, { status: 500 }); }`,
    fixedCode: `// ✅ exact allow-list
const ALLOWED = new Set(["https://app.yourapp.com"]);
const origin = req.headers.get("origin");
if (origin && ALLOWED.has(origin)) {
  headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Allow-Credentials", "true");
  headers.set("Vary", "Origin");
}

// ✅ generic errors, details in logs
catch (e) { log.error({ e, ref }); return Response.json({ error: "Server error", ref }, { status: 500 }); }`,
    howToTest: [
      "In Burp Repeater, send Origin: https://evil.example. Is it echoed back with credentials allowed?",
      "Trigger errors with bad input. Do responses show stack traces, SQL or file paths?",
      "Try OPTIONS, TRACE, PUT and DELETE on read-only endpoints.",
      "Check whether GraphQL introspection or API docs are public in production."
    ],
    prevent: [
      "CORS: exact origin allow-list, never reflect arbitrary origins with credentials.",
      "Generic error messages; details only in logs.",
      "Enforce TLS everywhere and add security headers.",
      "Disable unused methods, debug endpoints and production introspection.",
      "Mark private responses Cache-Control: no-store; review gateway and cloud settings in code."
    ],
    practice: [
      { label: "PortSwigger: CORS labs", url: "https://portswigger.net/web-security/cors" },
      { label: "OWASP REST Security Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" }
    ],
    interview: {
      q: "When is a CORS configuration dangerous?",
      a: "When it allows credentialed requests from origins you don't control, for example reflecting the request's Origin header, trusting null, or using a loose regex like anything ending in yourapp.com. Then any site a logged-in user visits can read their data. Use an exact allow-list and Vary: Origin."
    },
    quiz: {
      q: "Which CORS setup is dangerous?",
      options: ["Allow-Origin: https://app.yourapp.com", "Reflecting any Origin with Allow-Credentials: true", "No CORS headers at all", "Allow-Origin: * on a public, cookie-free API"],
      answer: 1,
      why: "Reflecting any origin with credentials lets every website read your logged-in users' data."
    }
  },
  {
    code: "API9",
    slug: "improper-inventory-management",
    name: "Improper Inventory Management",
    oneLiner: "Old, forgotten or undocumented APIs stay online with weaker security.",
    analogy:
      "You change the locks on the front door, but forget the old side entrance from the last renovation, which still opens with the old key.",
    explanation:
      "Teams ship v2 and forget v1 is still live. Staging and beta APIs sit on the internet with real data. Partners get endpoints nobody documented. Attackers find these through subdomain scanning, old mobile app versions and leaked docs, then use the weaker copy to reach the same data. You can't protect what you don't know you have.",
    hotspot: "inventory",
    actors: [A.attacker, A.api, A.db],
    attackFlow: [
      { from: "attacker", to: "attacker", text: "Scans subdomains and finds api-staging.yourapp.com and /api/v1." },
      { from: "attacker", to: "api", text: "Calls the old v1 login endpoint, which has no rate limit." },
      { from: "api", to: "db", text: "v1 still talks to the production database." },
      { from: "db", to: "attacker", text: "Passwords brute-forced via the forgotten door.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "attacker", to: "api", text: "Tries /api/v1/login and the staging host." },
      { from: "api", to: "attacker", text: "v1 was retired on schedule: 410 Gone.", tone: "good" },
      { from: "attacker", to: "api", text: "Staging is behind SSO and uses fake data only." },
      { from: "api", to: "api", text: "API inventory and gateway show every live endpoint and owner." }
    ],
    codeLang: "yaml",
    vulnerableCode: `# ❌ what actually runs vs what's documented
# openapi.yaml documents: /v2/orders, /v2/users
# reality on the internet:
#   /v1/*                (deprecated 2023, still live, no rate limits)
#   api-staging.example  (copy of prod data, no auth on /debug)
#   /internal/export     (partner endpoint, undocumented)`,
    fixedCode: `# ✅ every API is listed, owned and has a lifecycle
apis:
  - name: orders-api
    versions:
      - v2: { status: live, owner: payments-team, docs: openapi/v2.yaml }
      - v1: { status: retired, sunset: 2026-03-31 }   # returns 410 Gone
environments:
  staging: { exposure: vpn-or-sso, data: synthetic }
# Gateway rejects any route not in the OpenAPI spec.`,
    howToTest: [
      "List every subdomain you own (certificate transparency logs are a good start).",
      "Try older version paths: /v1, /v0, /beta, /internal, /old on your own APIs.",
      "Compare your OpenAPI docs with routes actually in the code and on the gateway.",
      "Check whether staging or test environments hold real customer data."
    ],
    prevent: [
      "Keep an inventory of every API, version, environment and owner.",
      "Retire old versions on a schedule and actually turn them off.",
      "Keep non-production environments private and free of real data.",
      "Generate docs from code (OpenAPI) and reject undocumented routes at the gateway.",
      "Apply the same security controls to every version."
    ],
    practice: [
      { label: "OWASP: API9:2023 Improper Inventory Management", url: "https://owasp.org/API-Security/editions/2023/en/0xa9-improper-inventory-management/" },
      { label: "PortSwigger: Finding hidden API endpoints", url: "https://portswigger.net/web-security/api-testing" }
    ],
    interview: {
      q: "How would you find shadow or zombie APIs in a company?",
      a: "Combine sources: gateway and load balancer logs, DNS and certificate transparency for subdomains, cloud resource inventories, code scanning for route definitions, and traffic analysis. Compare that with the documented inventory, then assign owners, retire what's unused, and block undocumented routes."
    },
    quiz: {
      q: "v2 has rate limiting but v1 is still live without it. Which risk?",
      options: ["Improper inventory management", "Injection", "BOLA", "Mass assignment"],
      answer: 0,
      why: "A forgotten old version is an inventory problem: it should have been retired or secured to the same standard."
    }
  },
  {
    code: "API10",
    slug: "unsafe-consumption-of-apis",
    name: "Unsafe Consumption of APIs",
    oneLiner: "Your app blindly trusts data from third-party APIs it calls.",
    analogy:
      "You'd never let a stranger walk into your kitchen, but you happily eat anything a delivery driver hands you, even if the bag looks tampered with.",
    explanation:
      "Developers validate user input but often trust partner APIs completely: payment providers, address lookups, enrichment services, AI APIs. If that partner is compromised, buggy or redirects you somewhere unexpected, unvalidated data can lead to injection, SSRF or broken business logic in your app. Treat third-party responses like user input.",
    hotspot: "outbound",
    actors: [A.server, A.thirdparty, A.db],
    attackFlow: [
      { from: "server", to: "thirdparty", text: "Calls a business-lookup API for a company name." },
      { from: "thirdparty", to: "server", text: "The compromised API returns a name containing '); DROP TABLE …" },
      { from: "server", to: "db", text: "Your code trusts it and builds SQL with string concatenation." },
      { from: "db", to: "db", text: "SQL injection, delivered through a \"trusted\" partner.", tone: "bad" }
    ],
    fixedFlow: [
      { from: "server", to: "thirdparty", text: "Calls the API over HTTPS with a timeout." },
      { from: "thirdparty", to: "server", text: "Returns the same malicious payload." },
      { from: "server", to: "server", text: "Validates the response with a schema; length and characters checked." },
      { from: "server", to: "db", text: "Parameterised query stores it safely as plain text.", tone: "good" }
    ],
    codeLang: "ts",
    vulnerableCode: `// ❌ partner data treated as trusted
const res = await fetch(\`https://lookup.partner.com/co/\${id}\`, { redirect: "follow" });
const company = await res.json();
await sql.unsafe(\`INSERT INTO leads (name) VALUES ('\${company.name}')\`);`,
    fixedCode: `// ✅ validate partner responses like user input
const Company = z.object({ name: z.string().max(200), country: z.string().length(2) });

const res = await fetch(\`https://lookup.partner.com/co/\${encodeURIComponent(id)}\`, {
  redirect: "error", signal: AbortSignal.timeout(5000),
});
const company = Company.parse(await res.json());
await sql\`INSERT INTO leads (name, country) VALUES (\${company.name}, \${company.country})\`;`,
    howToTest: [
      "List every third-party API your app calls and what it does with the response.",
      "Check whether responses are schema-validated or used directly in queries, HTML or URLs.",
      "Check that calls use HTTPS, timeouts and don't blindly follow redirects.",
      "Ask: if this partner were hacked tomorrow, what could they make our app do?"
    ],
    prevent: [
      "Validate and sanitise third-party data exactly like user input.",
      "Use HTTPS, timeouts, size limits, and don't follow redirects blindly.",
      "Use parameterised queries and output encoding for partner data too.",
      "Keep an allow-list of partner hosts and review their security.",
      "Limit what a partner's data can trigger automatically."
    ],
    practice: [
      { label: "OWASP: API10:2023 Unsafe Consumption of APIs", url: "https://owasp.org/API-Security/editions/2023/en/0xaa-unsafe-consumption-of-apis/" },
      { label: "OWASP Input Validation Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html" }
    ],
    interview: {
      q: "Why validate responses from a trusted partner API?",
      a: "Because trust is about who the partner is, not whether every response is safe. Partners get breached, have bugs, or get redirected. Validating schemas, encoding output and using parameterised queries means a compromised partner can't turn into injection or logic flaws in our system."
    },
    quiz: {
      q: "Data from a well-known partner API should be…",
      options: ["Trusted, since it's a big company", "Validated like any untrusted input", "Only checked in staging", "Base64-decoded"],
      answer: 1,
      why: "Partners can be compromised or buggy. Treat their data as untrusted input."
    }
  }
];

export const API_HOTSPOTS: Hotspot[] = [
  { id: "gateway", label: "Gateway & auth", detail: "Tokens, rate limits, CORS, TLS" },
  { id: "endpoints", label: "Endpoints & objects", detail: "IDs, fields, admin routes" },
  { id: "business", label: "Business flows", detail: "Sign-ups, purchases, rewards" },
  { id: "outbound", label: "Outbound calls", detail: "Fetching URLs, partner APIs" },
  { id: "inventory", label: "Versions & environments", detail: "v1, staging, undocumented routes" },
  { id: "data", label: "Database", detail: "Records behind the API", fallback: "Reached through API1, API3 and API5" }
];
