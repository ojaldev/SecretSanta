import { describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { placement } from "../src/runtime.js";

const root = path.join("C:\\santa");

describe("where the process listens and stores the draw", () => {
  it("stays on this computer unless Railway is hosting it", () => {
    const local = placement({ PORT: "8787" }, root);
    assert.equal(local.onRailway, false);
    assert.equal(local.host, "127.0.0.1");
    assert.equal(local.port, 8787);
    assert.equal(local.dbFile, path.join(root, "data", "santa.sqlite"));
    assert.equal(local.durable, true);
  });

  it("listens on Railway's port and keeps the draw on the mounted volume", () => {
    const hosted = placement(
      {
        RAILWAY_ENVIRONMENT: "production",
        PORT: "4321",
        RAILWAY_VOLUME_MOUNT_PATH: "/data",
      },
      root,
    );
    assert.equal(hosted.onRailway, true);
    assert.equal(hosted.host, "0.0.0.0");
    assert.equal(hosted.port, 4321);
    assert.equal(hosted.dbFile, "/data/santa.sqlite");
    assert.equal(hosted.durable, true);
  });

  it("uses an explicit host and database file when they are set", () => {
    const chosen = placement(
      {
        RAILWAY_PROJECT_ID: "proj",
        HOST: "127.0.0.1",
        SANTA_DB: "/draw/santa.sqlite",
        PORT: "80",
      },
      root,
    );
    assert.equal(chosen.host, "127.0.0.1");
    assert.equal(chosen.dbFile, "/draw/santa.sqlite");
    assert.equal(chosen.durable, true);
  });

  it("warns that a Railway deploy without a volume will forget the draw", () => {
    const loose = placement({ RAILWAY_SERVICE_ID: "svc", PORT: "8080" }, root);
    assert.equal(loose.dbFile, "/data/santa.sqlite");
    assert.equal(loose.durable, false);
  });
});
