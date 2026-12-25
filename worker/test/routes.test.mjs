import assert from "node:assert/strict";
import fs from "node:fs/promises";
import vm from "node:vm";

const source = await fs.readFile(new URL("../src/index.js", import.meta.url), "utf8");
const context = vm.createContext({ Response, Request, URL, btoa, unescape, console });
const module = new vm.SourceTextModule(source, { context });
await module.link(() => { throw new Error("Unexpected Worker import"); });
await module.evaluate();

const worker = module.namespace.default;
const env = {
  ALLOWED_ORIGIN: "https://example.test",
  GITHUB_REPO: "example/legacy-tools",
  SHARED_SECRET: "test-only-secret",
  GITHUB_TOKEN: "test-only-token",
};

function call(path, { method = "POST", headers, body, bindings = env } = {}) {
  const request = new Request(`https://worker.example.test${path}`, { method, headers, body });
  return worker.fetch(request, bindings);
}

context.fetch = () => { throw new Error("A retired route must never contact GitHub"); };
for (const path of ["/save-recap", "/save-decisions"]) {
  for (const suffix of ["", "/"]) {
    assert.equal((await call(path + suffix, { body: "not JSON" })).status, 410);
    assert.equal((await call(path + suffix, { method: "OPTIONS" })).status, 410);
  }
}

assert.equal((await call("/health", { method: "GET" })).status, 200);
assert.equal((await call("/save-tracker", { body: "{}" })).status, 401);

const headers = { Authorization: "Bearer test-only-secret", "Content-Type": "application/json" };
const body = JSON.stringify({ gantt: { clients: [{ name: "Fictional project" }] } });
assert.equal((await call("/save-tracker", { headers, body })).status, 404);

const requested = [];
context.fetch = async (url, init = {}) => {
  assert.ok(url.endsWith("/contents/data/delivery-tracker.json"));
  requested.push(init.method || "GET");
  return new Response(JSON.stringify({ sha: "test-sha" }), { status: 200 });
};
const activeEnv = { ...env, TRACKER_WRITE_ENABLED: "true" };
assert.equal((await call("/save-tracker", { headers, body: "{}", bindings: activeEnv })).status, 400);
const saved = await call("/save-tracker", { headers, body, bindings: activeEnv });
assert.equal(saved.status, 200);
assert.deepEqual(await saved.json(), { ok: true, path: "data/delivery-tracker.json", clients: 1, sprints: 0 });
assert.deepEqual(requested, ["GET", "PUT"]);
console.log("Legacy meeting routes are gone and tracker writes remain opt-in.");
