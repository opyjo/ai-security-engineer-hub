// Burp Suite Community Edition click-through lessons.
// The demo app ("shop.local") is fictional; only test apps you own.

export type BurpTab = "Dashboard" | "Target" | "Proxy" | "Intruder" | "Repeater" | "Decoder" | "Extensions";

export type BurpPanel =
  | { kind: "browser"; url: string; page: string[]; button?: string }
  | { kind: "intercept"; on: boolean; request?: string; press?: "Forward" | "Drop" | "toggle" | "Open browser" }
  | { kind: "history"; rows: { method: string; host: string; path: string; status: number; inScope?: boolean }[]; selected?: number; menu?: string }
  | { kind: "repeater"; request: string; response?: string; press?: "Send" }
  | { kind: "intruder"; request: string; payloads?: string[]; results?: { payload: string; status: number; length: number; flag?: boolean }[]; press?: "Start attack" }
  | { kind: "decoder"; input: string; output?: string; press?: string }
  | { kind: "extensions"; items: { name: string; what: string }[] };

export interface BurpFrame {
  tab: BurpTab;
  panel: BurpPanel;
  /** Text inside request/response to highlight as "this is what changed / look here" */
  highlight?: string;
  caption: string;
  tip?: string;
}

export interface BurpLesson {
  id: string;
  short: string;
  title: string;
  tool: string;
  goal: string;
  frames: BurpFrame[];
}

const LOGIN_REQ = `POST /api/login HTTP/2
Host: shop.local
Content-Type: application/json
Cookie: session=guest

{"email":"ade@test.local","password":"<your-test-password>"}`;

const ORDER_REQ = (id: string) => `GET /api/orders/${id} HTTP/2
Host: shop.local
Cookie: session=7f3a9c…(user Ade)
Accept: application/json`;

const ORDER_RES = (id: string, name: string, addr: string) => `HTTP/2 200 OK
Content-Type: application/json

{"id":${id},"customer":"${name}",
 "address":"${addr}","total":84.50}`;

export const BURP_LESSONS: BurpLesson[] = [
  {
    id: "intercept",
    short: "Intercept",
    title: "1. Set up and catch your first request",
    tool: "Proxy → Intercept",
    goal: "See exactly what your browser sends to the server, and pause it before it arrives.",
    frames: [
      {
        tab: "Proxy",
        panel: { kind: "intercept", on: false, press: "Open browser" },
        caption: "Open Burp, go to the Proxy tab, then Intercept. Click \"Open browser\". Burp's built-in Chromium is already set up to send traffic through Burp, so you don't need to change any proxy settings.",
        tip: "Use the built-in browser for testing and keep your normal browser for everyday browsing."
      },
      {
        tab: "Proxy",
        panel: { kind: "browser", url: "http://shop.local/login", page: ["Shop login", "Email: ade@test.local", "Password: ••••••••"], button: "Sign in" },
        caption: "In Burp's browser, open your own app (here, a local test shop) and get ready to log in. Nothing is paused yet."
      },
      {
        tab: "Proxy",
        panel: { kind: "intercept", on: true, press: "toggle" },
        caption: "Back in Burp, switch \"Intercept is on\". From now on, every request waits in Burp until you decide what to do with it."
      },
      {
        tab: "Proxy",
        panel: { kind: "intercept", on: true, request: LOGIN_REQ },
        highlight: `{"email":"ade@test.local","password":"<your-test-password>"}`,
        caption: "Click Sign in. The request is caught. You can read everything: the method, the path, the cookies and the JSON body with the email and password.",
        tip: "Notice the password travels inside the request body. That's normal over HTTPS; it's why HTTPS matters."
      },
      {
        tab: "Proxy",
        panel: { kind: "intercept", on: true, request: LOGIN_REQ, press: "Forward" },
        caption: "Click Forward to send it on to the server (or Drop to throw it away). Then turn Intercept off so you can browse normally; Burp still records everything."
      }
    ]
  },
  {
    id: "history",
    short: "History & scope",
    title: "2. Read the HTTP history and set your scope",
    tool: "Proxy → HTTP history, Target → Scope",
    goal: "Find the interesting requests, and stop Burp recording noise from other sites.",
    frames: [
      {
        tab: "Proxy",
        panel: {
          kind: "history",
          rows: [
            { method: "GET", host: "fonts.googleapis.com", path: "/css2?family=…", status: 200 },
            { method: "POST", host: "shop.local", path: "/api/login", status: 200 },
            { method: "GET", host: "analytics.example", path: "/collect", status: 204 },
            { method: "GET", host: "shop.local", path: "/api/orders/1001", status: 200 },
            { method: "GET", host: "shop.local", path: "/api/me", status: 200 }
          ]
        },
        caption: "Browse your app normally with Intercept off: log in, open your orders, view your profile. Proxy → HTTP history lists every request. It's noisy: fonts and analytics are mixed in."
      },
      {
        tab: "Target",
        panel: {
          kind: "history",
          rows: [
            { method: "GET", host: "fonts.googleapis.com", path: "/css2?family=…", status: 200 },
            { method: "POST", host: "shop.local", path: "/api/login", status: 200, inScope: true },
            { method: "GET", host: "analytics.example", path: "/collect", status: 204 },
            { method: "GET", host: "shop.local", path: "/api/orders/1001", status: 200, inScope: true },
            { method: "GET", host: "shop.local", path: "/api/me", status: 200, inScope: true }
          ],
          selected: 1,
          menu: "Add to scope"
        },
        caption: "Right-click a request to your app and choose \"Add to scope\". Scope is the list of hosts you're allowed to test, which keeps you legal and focused.",
        tip: "Only ever put apps you own, or have written permission to test, in scope."
      },
      {
        tab: "Proxy",
        panel: {
          kind: "history",
          rows: [
            { method: "POST", host: "shop.local", path: "/api/login", status: 200, inScope: true },
            { method: "GET", host: "shop.local", path: "/api/orders/1001", status: 200, inScope: true },
            { method: "GET", host: "shop.local", path: "/api/me", status: 200, inScope: true }
          ],
          selected: 1
        },
        caption: "In the history filter, tick \"Show only in-scope items\". Now you only see your app. Look for requests with IDs in them, like /api/orders/1001. They're your first targets."
      }
    ]
  },
  {
    id: "repeater",
    short: "Repeater",
    title: "3. Use Repeater to test for IDOR",
    tool: "Repeater",
    goal: "Change one thing in a request, resend it, and see how the server reacts. This is the tool you'll use most.",
    frames: [
      {
        tab: "Proxy",
        panel: {
          kind: "history",
          rows: [
            { method: "GET", host: "shop.local", path: "/api/orders/1001", status: 200, inScope: true },
            { method: "GET", host: "shop.local", path: "/api/me", status: 200, inScope: true }
          ],
          selected: 0,
          menu: "Send to Repeater (Ctrl+R)"
        },
        caption: "Right-click your own order request (/api/orders/1001) and choose \"Send to Repeater\", or press Ctrl+R (Cmd+R on Mac)."
      },
      {
        tab: "Repeater",
        panel: { kind: "repeater", request: ORDER_REQ("1001"), response: ORDER_RES("1001", "Ade O.", "47 Mayfield Rd, Hamilton") , press: "Send" },
        highlight: "1001",
        caption: "In Repeater, click Send. You get your own order back. This is the baseline: what a normal, allowed request looks like."
      },
      {
        tab: "Repeater",
        panel: { kind: "repeater", request: ORDER_REQ("1002") },
        highlight: "1002",
        caption: "Now change just one thing: the order ID from 1001 to 1002. Same cookie, same everything else. You're asking for someone else's order while logged in as Ade."
      },
      {
        tab: "Repeater",
        panel: { kind: "repeater", request: ORDER_REQ("1002"), response: ORDER_RES("1002", "Grace K.", "12 King St W, Toronto"), press: "Send" },
        highlight: "Grace K.",
        caption: "Click Send. The server returned Grace's order and home address. That's broken access control (IDOR/BOLA), found in under a minute.",
        tip: "If you get 403 or 404 instead, the check is working. Write down both results: proving a control works is useful evidence too."
      },
      {
        tab: "Repeater",
        panel: {
          kind: "repeater",
          request: ORDER_REQ("1002"),
          response: `HTTP/2 404 Not Found
Content-Type: application/json

{"error":"Not found"}`,
          press: "Send"
        },
        highlight: "404 Not Found",
        caption: "After you fix the code (ownership check in the query), resend the same request. 404 Not Found: the fix works. Repeater is how you confirm fixes, too."
      }
    ]
  },
  {
    id: "intruder",
    short: "Intruder",
    title: "4. Use Intruder to test a login rate limit",
    tool: "Intruder",
    goal: "Send many variations of one request automatically, for example to check that your login blocks repeated guesses.",
    frames: [
      {
        tab: "Intruder",
        panel: {
          kind: "intruder",
          request: `POST /api/login HTTP/2
Host: shop.local
Content-Type: application/json

{"email":"test-user@test.local","password":"§guess§"}`
        },
        highlight: "§guess§",
        caption: "Send your login request to Intruder (Ctrl+I). Select the password value and click \"Add §\". The part between § marks is what Intruder will swap for each attempt.",
        tip: "Use a test account you created. Never run this against real users or someone else's site."
      },
      {
        tab: "Intruder",
        panel: {
          kind: "intruder",
          request: `POST /api/login HTTP/2
Host: shop.local
Content-Type: application/json

{"email":"test-user@test.local","password":"§guess§"}`,
          payloads: ["password1", "123456", "wrong-guess-3", "letmein", "qwerty", "…20 more"]
        },
        caption: "Choose the Sniper attack type, then in the Payloads panel paste a short list of wrong passwords. You're not trying to break in, just checking whether anything slows you down."
      },
      {
        tab: "Intruder",
        panel: {
          kind: "intruder",
          request: "",
          press: "Start attack",
          results: [
            { payload: "password1", status: 401, length: 64 },
            { payload: "123456", status: 401, length: 64 },
            { payload: "wrong-guess-3", status: 401, length: 64 },
            { payload: "letmein", status: 401, length: 64 },
            { payload: "qwerty", status: 401, length: 64 },
            { payload: "…", status: 401, length: 64, flag: true }
          ]
        },
        caption: "Click Start attack. Every attempt returns 401, 25 times in a row, with no 429 and no lockout. That means there is no rate limit: an attacker could guess forever.",
        tip: "Sort by Status or Length: a different value usually means something interesting happened."
      },
      {
        tab: "Intruder",
        panel: {
          kind: "intruder",
          request: "",
          press: "Start attack",
          results: [
            { payload: "password1", status: 401, length: 64 },
            { payload: "123456", status: 401, length: 64 },
            { payload: "wrong-guess-3", status: 401, length: 64 },
            { payload: "letmein", status: 401, length: 64 },
            { payload: "qwerty", status: 401, length: 64 },
            { payload: "…", status: 429, length: 31, flag: true }
          ]
        },
        caption: "After adding a rate limit (5 tries per 15 minutes), run it again. From attempt six onward you get 429 Too Many Requests. Fixed and proven.",
        tip: "In Community Edition, Intruder is deliberately slowed down. That's fine for checks like this one."
      }
    ]
  },
  {
    id: "decoder",
    short: "Decoder",
    title: "5. Use Decoder to read a token",
    tool: "Decoder",
    goal: "Turn encoded data (Base64, URL encoding, JWTs) into readable text to understand what the app trusts.",
    frames: [
      {
        tab: "Decoder",
        panel: { kind: "decoder", input: "eyJzdWIiOiI1NyIsInJvbGUiOiJ1c2VyIiwiZXhwIjoxNzk2MDAwMDAwfQ" },
        caption: "Copy the middle part of a JWT from a request (the text between the two dots) and paste it into Decoder."
      },
      {
        tab: "Decoder",
        panel: {
          kind: "decoder",
          input: "eyJzdWIiOiI1NyIsInJvbGUiOiJ1c2VyIiwiZXhwIjoxNzk2MDAwMDAwfQ",
          output: `{"sub":"57","role":"user","exp":1796000000}`,
          press: "Decode as Base64"
        },
        highlight: `"role":"user"`,
        caption: "Choose \"Decode as Base64\". It's just readable JSON: the user ID, a role and an expiry time. Anyone can read a JWT. What protects it is the signature.",
        tip: "This is why you should never put secrets inside a JWT: it is encoded, not encrypted."
      },
      {
        tab: "Decoder",
        panel: {
          kind: "decoder",
          input: `{"sub":"57","role":"admin","exp":1796000000}`,
          output: "eyJzdWIiOiI1NyIsInJvbGUiOiJhZG1pbiIsImV4cCI6MTc5NjAwMDAwMH0",
          press: "Encode as Base64"
        },
        highlight: `"role":"admin"`,
        caption: "Now change role to admin and encode it again. Put it back in the token in Repeater and send it. If the server accepts it, it isn't verifying signatures: a critical bug (API2 on the API Top 10 page)."
      }
    ]
  },
  {
    id: "extensions",
    short: "Extensions",
    title: "6. Add helpful extensions",
    tool: "Extensions → BApp Store",
    goal: "Free add-ons that automate common AppSec checks.",
    frames: [
      {
        tab: "Extensions",
        panel: {
          kind: "extensions",
          items: [
            { name: "Autorize", what: "Replays every request you make as a second, lower-privileged user and flags ones that still work. The fastest way to find access-control bugs." },
            { name: "JWT Editor", what: "Decode, edit, re-sign and attack JSON Web Tokens (for example, alg:none and key confusion)." },
            { name: "Logger++", what: "A more powerful, searchable history of every request, with filters and colour rules." },
            { name: "Param Miner", what: "Finds hidden parameters and headers an endpoint accepts but doesn't advertise." },
            { name: "Turbo Intruder", what: "Very fast request sending; good for testing race conditions like double-spending a coupon." }
          ]
        },
        caption: "Go to Extensions → BApp Store and install these. Some need Jython or work best in Pro, but Autorize, JWT Editor and Logger++ are great in Community.",
        tip: "Start with Autorize: log in as two test users, and it tests access control for you while you browse."
      }
    ]
  }
];

export const BURP_SHORTCUTS: [string, string][] = [
  ["Ctrl/Cmd + R", "Send to Repeater"],
  ["Ctrl/Cmd + I", "Send to Intruder"],
  ["Ctrl/Cmd + Space", "Send request (in Repeater)"],
  ["Ctrl/Cmd + F", "Forward intercepted request"],
  ["Ctrl/Cmd + Shift + R", "Go to Repeater tab"],
  ["Ctrl/Cmd + U", "URL-encode selected text"],
  ["Ctrl/Cmd + Shift + U", "URL-decode selected text"],
  ["Ctrl/Cmd + B", "Base64-encode selected text"]
];

export const BURP_CHECKLIST: string[] = [
  "Add only your own app to scope, and tick \"Show only in-scope items\".",
  "Click through every feature once with Intercept off, so history captures it all.",
  "For every request with an ID: Repeater, swap in another user's ID (IDOR / BOLA).",
  "For every admin or privileged action: replay it as a normal user (BFLA). Autorize helps.",
  "For every update request: add extra fields like role or isAdmin (mass assignment).",
  "For login, reset and OTP: Intruder with ~25 wrong values (rate limiting).",
  "Decode every token and cookie. Change values and see if the server notices.",
  "Put ' and <img src=x onerror=alert(1)> into inputs (injection and XSS).",
  "Trigger errors with bad input. Look for stack traces (misconfiguration).",
  "Write down each finding: request, response, impact and fix. Then retest after fixing."
];
