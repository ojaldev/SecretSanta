import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import {
  addPerson,
  addRule,
  createGathering,
  deleteGathering,
  getOrganizerView,
  getParcel,
  listGatherings,
  openDraw,
  removePerson,
  removeRule,
  tearParcel,
} from "./db.js";
import { deletePage, homePage, missingPage, organizerPage, parcelPage } from "./pages.js";

const TYPES = {
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

const SECURITY = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "x-frame-options": "DENY",
  "content-security-policy":
    "default-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; script-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
};

function isLocal(host) {
  const name = String(host || "")
    .split(":")[0]
    .replace(/^\[|\]$/g, "")
    .toLowerCase();
  return name === "localhost" || name === "127.0.0.1" || name === "::1";
}

function send(res, status, body, type, extra = {}) {
  res.writeHead(status, {
    "content-type": type,
    "cache-control": "no-store",
    ...SECURITY,
    ...extra,
  });
  res.end(body);
}

function redirect(res, location) {
  send(res, 303, "See other", "text/plain; charset=utf-8", { location });
}

async function readForm(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 20_000) return null;
    chunks.push(chunk);
  }
  return new URLSearchParams(Buffer.concat(chunks).toString("utf8"));
}

function sameOrigin(req) {
  const origin = req.headers.origin;
  const site = req.headers["sec-fetch-site"];
  const fromThisPage = site === "same-origin" || site === "none";
  // A form post sends Origin: null when the page asks browsers not to send a referrer.
  if (!origin) return !site || fromThisPage;
  if (origin === "null") return fromThisPage;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

function serveStatic(pathname, res, publicDir) {
  const allowed =
    pathname === "/styles.css" ||
    pathname === "/desk.js" ||
    pathname === "/tear.js" ||
    pathname === "/boot.js" ||
    pathname === "/favicon.svg" ||
    pathname === "/tear-mask.svg" ||
    pathname === "/robots.txt" ||
    pathname.startsWith("/fonts/");
  if (!allowed) return false;
  const file = path.resolve(publicDir, `.${pathname}`);
  const relative = path.relative(publicDir, file);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return false;
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return false;
  const ext = path.extname(file);
  res.writeHead(200, {
    "content-type": TYPES[ext] || "application/octet-stream",
    "cache-control": ext === ".woff2" ? "public, max-age=86400" : "no-cache",
    ...SECURITY,
  });
  fs.createReadStream(file).pipe(res);
  return true;
}

export function createServer({ db, root }) {
  const publicDir = path.join(root, "public");
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || "/", "http://localhost");
      const pathname = url.pathname;
      if (req.method === "GET" && serveStatic(pathname, res, publicDir)) return;
      if (req.method === "POST" && !sameOrigin(req)) {
        send(res, 403, "That request did not come from this page.", "text/plain; charset=utf-8");
        return;
      }
      const local = isLocal(req.headers.host);
      const error = url.searchParams.get("error") || "";

      if (req.method === "GET" && pathname === "/") {
        send(
          res,
          200,
          homePage({ local, gatherings: local ? listGatherings(db) : [], error }),
          "text/html; charset=utf-8",
        );
        return;
      }
      if (req.method === "GET" && pathname === "/health") {
        send(res, 200, "ok", "text/plain; charset=utf-8");
        return;
      }
      if (req.method === "POST" && pathname === "/gatherings") {
        const form = await readForm(req);
        if (!form) {
          send(res, 413, "That form was too large.", "text/plain; charset=utf-8");
          return;
        }
        const result = createGathering(db, form.get("name"));
        redirect(res, result.error ? `/?error=${encodeURIComponent(result.error)}` : `/g/${result.token}`);
        return;
      }

      const organizer = pathname.match(/^\/g\/([A-Za-z0-9_-]{20,80})(\/[^/]+(?:\/[^/]+)?)?$/);
      if (organizer) {
        const token = organizer[1];
        const action = organizer[2] || "";
        if (req.method === "GET" && action === "") {
          const view = getOrganizerView(db, token);
          if (!view) {
            send(res, 404, missingPage(), "text/html; charset=utf-8");
            return;
          }
          send(res, 200, organizerPage({ view, error, local }), "text/html; charset=utf-8");
          return;
        }
        if (req.method === "GET" && action === "/delete") {
          const view = getOrganizerView(db, token);
          if (!view) {
            send(res, 404, missingPage(), "text/html; charset=utf-8");
            return;
          }
          send(res, 200, deletePage({ name: view.name, token }), "text/html; charset=utf-8");
          return;
        }
        if (req.method === "POST") {
          const form = await readForm(req);
          if (!form) {
            send(res, 413, "That form was too large.", "text/plain; charset=utf-8");
            return;
          }
          let result = { error: "missing" };
          if (action === "/people") result = addPerson(db, token, form.get("name"));
          else if (action === "/people/remove") result = removePerson(db, token, form.get("id"));
          else if (action === "/rules") result = addRule(db, token, form.get("a"), form.get("b"));
          else if (action === "/rules/remove") result = removeRule(db, token, form.get("pair"));
          else if (action === "/open") result = openDraw(db, token);
          else if (action === "/delete") {
            result = deleteGathering(db, token);
            if (!result.error) {
              redirect(res, "/");
              return;
            }
          } else {
            send(res, 404, missingPage(), "text/html; charset=utf-8");
            return;
          }
          redirect(res, result.error ? `/g/${token}?error=${encodeURIComponent(result.error)}` : `/g/${token}`);
          return;
        }
      }

      const parcel = pathname.match(/^\/p\/([A-Za-z0-9_-]{20,80})(\/draw)?$/);
      if (parcel) {
        const token = parcel[1];
        if (req.method === "POST" && parcel[2] === "/draw") {
          const result = tearParcel(db, token);
          if (req.headers["x-santa"] === "1") {
            send(
              res,
              result.ok ? 200 : 409,
              JSON.stringify(result.ok ? { name: result.name } : { error: result.error }),
              "application/json; charset=utf-8",
            );
            return;
          }
          redirect(res, result.ok ? `/p/${token}?fresh=1` : `/p/${token}?error=${encodeURIComponent(result.error)}`);
          return;
        }
        if (req.method === "GET" && !parcel[2]) {
          const view = getParcel(db, token);
          if (!view) {
            send(res, 404, missingPage(), "text/html; charset=utf-8");
            return;
          }
          send(
            res,
            200,
            parcelPage({ view, fresh: url.searchParams.has("fresh") && view.torn, error }),
            "text/html; charset=utf-8",
          );
          return;
        }
      }

      send(res, 404, missingPage(), "text/html; charset=utf-8");
    } catch (error) {
      console.error(error);
      send(res, 500, "Something broke on this computer. Try that again.", "text/plain; charset=utf-8");
    }
  });
}
