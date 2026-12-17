import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";
import { createServer } from "../src/app.js";
import { openDb } from "../src/db.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function hit(server, { method = "GET", path: urlPath, host, body, headers = {} }) {
  const { port } = server.address();
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        port,
        method,
        path: urlPath,
        headers: {
          host: host || `127.0.0.1:${port}`,
          ...(body ? { "content-type": "application/x-www-form-urlencoded", "content-length": Buffer.byteLength(body) } : {}),
          ...headers,
        },
      },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString("utf8"),
          });
        });
      },
    );
    req.on("error", reject);
    req.end(body);
  });
}

describe("the gathering", () => {
  let server;
  let dir;
  let db;

  before(async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "santa-"));
    db = openDb(path.join(dir, "santa.sqlite"));
    server = createServer({ db, root });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  });

  after(async () => {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("keeps the organizer from seeing a match, and gives each person a different one", async () => {
    const created = await hit(server, { method: "POST", path: "/gatherings", body: "name=The+cousins" });
    assert.equal(created.status, 303);
    const organizer = created.headers.location;
    const names = ["Zephyr Quinn", "Isolde Marsh", "Casper Nguyen", "Juniper Blake"];
    for (const name of names) {
      const added = await hit(server, { method: "POST", path: `${organizer}/people`, body: `name=${encodeURIComponent(name)}` });
      assert.equal(added.status, 303);
    }
    const desk = await hit(server, { path: organizer });
    const ids = [...desk.body.matchAll(/name="id" value="(\d+)"/g)].map((match) => match[1]);
    const ruled = await hit(server, {
      method: "POST",
      path: `${organizer}/rules`,
      body: `a=${ids[0]}&b=${ids[1]}`,
    });
    assert.equal(ruled.status, 303);
    assert.equal(ruled.headers.location.includes("error"), false);
    const alsoLegal = await hit(server, {
      method: "POST",
      path: `${organizer}/rules`,
      body: `a=${ids[0]}&b=${ids[2]}`,
    });
    assert.equal(alsoLegal.headers.location.includes("error"), false);
    const impossible = await hit(server, {
      method: "POST",
      path: `${organizer}/rules`,
      body: `a=${ids[0]}&b=${ids[3]}`,
    });
    assert.match(impossible.headers.location, /error=impossible/);

    const opened = await hit(server, { method: "POST", path: `${organizer}/open`, body: "" });
    assert.equal(opened.headers.location, organizer);

    const withLinks = await hit(server, { path: organizer });
    const rows = [...withLinks.body.matchAll(/<span class="who">([^<]+)<\/span>[\s\S]*?data-copy="(\/p\/[^"]+)"/g)];
    assert.equal(rows.length, 4);

    const drawn = new Map();
    for (const row of rows) {
      const giver = row[1];
      const link = row[2];
      const before = await hit(server, { path: link });
      assert.match(before.body, /Tear the paper/);
      const posted = await hit(server, { method: "POST", path: `${link}/draw`, body: "" });
      assert.match(posted.headers.location, /fresh=1/);
      const parcel = await hit(server, { path: posted.headers.location });
      const found = parcel.body.match(/class="match"[^>]*>([^<]+)</);
      assert.ok(found, parcel.body);
      const match = found[1];
      assert.notEqual(match, giver);
      for (const other of names) {
        if (other !== giver && other !== match) assert.equal(parcel.body.includes(other), false, other);
      }
      drawn.set(giver, match);
    }
    assert.deepEqual([...drawn.values()].sort(), [...names].sort());
    assert.notEqual(drawn.get("Zephyr Quinn"), "Isolde Marsh");
    assert.notEqual(drawn.get("Isolde Marsh"), "Zephyr Quinn");

    const after = await hit(server, { path: organizer });
    assert.doesNotMatch(after.body, /You are buying for/);
    const late = await hit(server, { method: "POST", path: `${organizer}/people`, body: "name=Extra" });
    assert.match(late.headers.location, /error=locked/);
  });

  it("accepts a form post from this page and refuses one from another site", async () => {
    const allowed = await hit(server, {
      method: "POST",
      path: "/gatherings",
      body: "name=Form+post",
      headers: { origin: "null", "sec-fetch-site": "same-origin" },
    });
    assert.equal(allowed.status, 303);
    assert.match(allowed.headers.location, /^\/g\//);
    const refused = await hit(server, {
      method: "POST",
      path: "/gatherings",
      body: "name=Outside",
      headers: { origin: "https://evil.example", "sec-fetch-site": "cross-site" },
    });
    assert.equal(refused.status, 403);
  });

  it("hides gatherings from a tunnel host", async () => {
    const local = await hit(server, { path: "/" });
    assert.match(local.body, /On this computer/);
    assert.match(local.body, /The cousins/);
    const remote = await hit(server, { path: "/", host: "santa.example.com" });
    assert.doesNotMatch(remote.body, /The cousins/);
    assert.doesNotMatch(remote.body, /On this computer/);
  });
});
