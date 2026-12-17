import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "./app.js";
import { openDb } from "./db.js";
import { placement } from "./runtime.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const place = placement(process.env, root);

if (!Number.isInteger(place.port) || place.port < 1 || place.port > 65535) {
  console.error("PORT must be a whole number from 1 to 65535.");
  process.exit(1);
}

const db = openDb(place.dbFile);
createServer({ db, root }).listen(place.port, place.host, () => {
  console.log(`Secret Santa is listening on ${place.host}:${place.port}`);
  if (place.onRailway) {
    if (place.durable) console.log(`The draw is stored at ${place.dbFile}`);
    else console.log("No Railway volume is mounted. This draw will be erased on the next deploy. Mount a volume at /data.");
  } else {
    console.log("Leave this window open. Point cloudflared at this address when you want the family to reach it.");
  }
});
