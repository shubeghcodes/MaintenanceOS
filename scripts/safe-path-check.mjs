// Self-check for src/lib/safe-path.ts. Usage: node scripts/safe-path-check.mjs
import { safeInternalPath } from "../src/lib/safe-path.ts";

const cases = [
  ["/", "/"],
  ["/account?x=1", "/account?x=1"],
  ["/work-orders/12#notes", "/work-orders/12#notes"],
  ["/a/../b", "/"],
  ["/.//evil.com", "/"],
  ["/..//evil.com", "/"],
  ["/a/..//evil.com", "/"],
  ["/%2e//evil.com", "/"],
  ["/%2e%2e//evil.com", "/"],
  ["/a.b/c..d", "/a.b/c..d"],
  ["//evil.com", "/"],
  ["///evil.com", "/"],
  ["/\\evil.com", "/"],
  ["/%09/evil.com", "/"],
  ["/\t/evil.com", "/"],
  ["/\n/evil.com", "/"],
  ["/%0d%0a/evil.com", "/"],
  ["/%5Cevil.com", "/"],
  ["/%2F%2Fevil.com", "/"],
  ["%2F%2Fevil.com", "/"],
  ["/%252F%252Fevil.com", "/"],
  ["/%", "/"],
  ["https://evil.com", "/"],
  ["http://evil.com/x", "/"],
  ["javascript:alert(1)", "/"],
  ["evil.com", "/"],
  ["", "/"],
  [null, "/"],
  [undefined, "/"],
];
let bad = 0;
for (const [input, want] of cases) {
  const got = safeInternalPath(input);
  const ok = got === want;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${JSON.stringify(input)} -> ${JSON.stringify(got)}${ok ? "" : ` (wanted ${JSON.stringify(want)})`}`);
}
if (safeInternalPath("//evil.com", "/login") !== "/login") { bad++; console.log("FAIL custom fallback"); }
console.log(bad ? `\n${bad} failed` : "\nAll passed");
process.exit(bad ? 1 : 0);
