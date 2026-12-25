/**
 * Save-only bridge for the legacy Delivery tracker snapshot.
 * BPP meeting recaps and decision records are filed in the private workspace.
 */
const RETIRED_MEETING_ROUTES = new Set(["/save-recap", "/save-decisions"]);

export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
    };

    const url = new URL(request.url);
    if (RETIRED_MEETING_ROUTES.has(url.pathname.replace(/\/+$/, ""))) {
      return json({ error: "Meeting saves moved to the private BPP workspace" }, 410, corsHeaders);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (url.pathname === "/" || url.pathname === "/health") {
      return json({ ok: true, service: "bpp-recap-worker", mode: "delivery-tracker-only" }, 200, corsHeaders);
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405, corsHeaders);
    }

    const auth = request.headers.get("authorization") || "";
    if (auth !== `Bearer ${env.SHARED_SECRET}`) {
      return json({ error: "Unauthorized" }, 401, corsHeaders);
    }

    let payload;
    try {
      payload = await request.json();
    } catch (e) {
      return json({ error: "Invalid JSON body" }, 400, corsHeaders);
    }

    try {
      if (url.pathname === "/save-tracker" && env.TRACKER_WRITE_ENABLED === "true") {
        return await handleSaveTracker(payload, env, corsHeaders);
      }
      return json({ error: "Not found" }, 404, corsHeaders);
    } catch (err) {
      console.error("Worker error", err);
      return json({ error: err.message || "Internal error" }, 500, corsHeaders);
    }
  },
};

// ---------- Save Delivery Tracker snapshot ----------

async function handleSaveTracker(payload, env, cors) {
  // The whole snapshot is built offline (bpp-delivery-tracker skill / build.py)
  // and posted as-is. Validate shape, then overwrite the committed file.
  if (!payload || (!payload.gantt && !payload.velocity)) {
    return json({ error: "gantt or velocity required" }, 400, cors);
  }
  const path = "data/delivery-tracker.json";
  await commitFileToGitHub(env, path, JSON.stringify(payload, null, 2), "Refresh delivery-tracker snapshot");
  const clients = (payload.gantt && payload.gantt.clients) ? payload.gantt.clients.length : 0;
  const sprints = (payload.velocity && payload.velocity.history) ? payload.velocity.history.length : 0;
  return json({ ok: true, path, clients, sprints }, 200, cors);
}

// ---------- GitHub commit helpers ----------

async function commitFileToGitHub(env, path, content, message) {
  const current = await ghGet(env, path);
  await ghPut(env, path, content, message, current ? current.sha : null);
}

async function ghGet(env, path) {
  const url = `https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}`;
  const r = await fetch(url, {
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "bpp-recap-worker",
    },
  });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`GitHub GET ${path} failed: ${r.status} ${await r.text()}`);
  return await r.json();
}

async function ghPut(env, path, content, message, sha) {
  const url = `https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}`;
  const body = {
    message,
    content: btoa(unescape(encodeURIComponent(content))),
    branch: "main",
  };
  if (sha) body.sha = sha;
  const r = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "bpp-recap-worker",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`GitHub PUT ${path} failed: ${r.status} ${await r.text()}`);
  return await r.json();
}

// ---------- Helpers ----------

function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", ...(headers || {}) },
  });
}
