import fs from "node:fs";
import path from "node:path";
import { randomBytes, randomInt } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { solvable, validRecipientIds } from "./draw.js";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS gatherings (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  organizer_token TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  opened_at TEXT
);
CREATE TABLE IF NOT EXISTS people (
  id INTEGER PRIMARY KEY,
  gathering_id INTEGER NOT NULL REFERENCES gatherings(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  recipient_id INTEGER REFERENCES people(id),
  drawn_at TEXT
);
CREATE TABLE IF NOT EXISTS exclusions (
  gathering_id INTEGER NOT NULL REFERENCES gatherings(id) ON DELETE CASCADE,
  person_id INTEGER NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  blocked_id INTEGER NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  pair_key TEXT NOT NULL,
  PRIMARY KEY (person_id, blocked_id)
);
`;

export function openDb(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA foreign_keys = ON");
  db.exec("PRAGMA journal_mode = WAL");
  db.exec(SCHEMA);
  return db;
}

export function cleanName(raw, max) {
  const name = String(raw ?? "").replace(/\s+/g, " ").trim();
  if (!name) return { error: "empty" };
  if ([...name].length > max) return { error: "long" };
  return { name };
}

function token() {
  return randomBytes(24).toString("base64url");
}

function pairKey(a, b) {
  const [left, right] = [Number(a), Number(b)].sort((x, y) => x - y);
  return `${left}:${right}`;
}

function now() {
  return new Date().toISOString();
}

export function createGathering(db, rawName) {
  const cleaned = cleanName(rawName, 60);
  if (cleaned.error) return cleaned;
  const organizerToken = token();
  db.prepare(
    "INSERT INTO gatherings (name, organizer_token, created_at) VALUES (?, ?, ?)",
  ).run(cleaned.name, organizerToken, now());
  return { token: organizerToken };
}

export function listGatherings(db) {
  return db
    .prepare(
      "SELECT name, organizer_token, created_at FROM gatherings ORDER BY created_at DESC",
    )
    .all();
}

function gatheringRow(db, organizerToken) {
  return db.prepare("SELECT * FROM gatherings WHERE organizer_token = ?").get(organizerToken);
}

function peopleRows(db, gatheringId) {
  return db
    .prepare(
      "SELECT id, name, token, recipient_id AS recipientId, drawn_at AS drawnAt FROM people WHERE gathering_id = ? ORDER BY id",
    )
    .all(gatheringId);
}

function blockedSet(db, gatheringId) {
  const rows = db
    .prepare("SELECT person_id, blocked_id FROM exclusions WHERE gathering_id = ?")
    .all(gatheringId);
  return new Set(rows.map((row) => `${row.person_id}:${row.blocked_id}`));
}

function isLocked(people) {
  return people.some((person) => person.drawnAt);
}

export function getOrganizerView(db, organizerToken) {
  const gathering = gatheringRow(db, organizerToken);
  if (!gathering) return null;
  const people = peopleRows(db, gathering.id).map((person) => ({
    id: person.id,
    name: person.name,
    token: person.token,
    torn: Boolean(person.drawnAt),
  }));
  const pairs = db
    .prepare(
      `SELECT pair_key AS pairKey,
              MIN(person_id) AS leftId,
              MAX(person_id) AS rightId
       FROM exclusions
       WHERE gathering_id = ?
       GROUP BY pair_key
       ORDER BY pair_key`,
    )
    .all(gathering.id)
    .map((pair) => ({
      pairKey: pair.pairKey,
      left: people.find((person) => person.id === pair.leftId)?.name ?? "",
      right: people.find((person) => person.id === pair.rightId)?.name ?? "",
    }));
  return {
    name: gathering.name,
    token: gathering.organizer_token,
    opened: Boolean(gathering.opened_at),
    locked: people.some((person) => person.torn),
    people,
    pairs,
  };
}

export function addPerson(db, organizerToken, rawName) {
  const gathering = gatheringRow(db, organizerToken);
  if (!gathering) return { error: "missing-gathering" };
  const cleaned = cleanName(rawName, 40);
  if (cleaned.error) return cleaned;
  const people = peopleRows(db, gathering.id);
  if (isLocked(people)) return { error: "locked" };
  if (people.some((person) => person.name.toLowerCase() === cleaned.name.toLowerCase())) {
    return { error: "duplicate" };
  }
  db.prepare("INSERT INTO people (gathering_id, name, token) VALUES (?, ?, ?)").run(
    gathering.id,
    cleaned.name,
    token(),
  );
  return { ok: true };
}

export function removePerson(db, organizerToken, personId) {
  const gathering = gatheringRow(db, organizerToken);
  if (!gathering) return { error: "missing-gathering" };
  const people = peopleRows(db, gathering.id);
  if (isLocked(people)) return { error: "locked" };
  const id = Number(personId);
  if (!people.some((person) => person.id === id)) return { error: "missing" };
  const remaining = people.filter((person) => person.id !== id);
  const blocked = blockedSet(db, gathering.id);
  for (const key of [...blocked]) {
    const [left, right] = key.split(":").map(Number);
    if (left === id || right === id) blocked.delete(key);
  }
  if (remaining.length >= 2 && !solvable(remaining, blocked)) return { error: "remove-breaks" };
  db.prepare("DELETE FROM exclusions WHERE gathering_id = ? AND (person_id = ? OR blocked_id = ?)").run(
    gathering.id,
    id,
    id,
  );
  db.prepare("DELETE FROM people WHERE id = ? AND gathering_id = ?").run(id, gathering.id);
  if (remaining.length < 2 && gathering.opened_at) {
    db.prepare("UPDATE gatherings SET opened_at = NULL WHERE id = ?").run(gathering.id);
  }
  return { ok: true };
}

export function addRule(db, organizerToken, rawA, rawB) {
  const gathering = gatheringRow(db, organizerToken);
  if (!gathering) return { error: "missing-gathering" };
  const people = peopleRows(db, gathering.id);
  if (isLocked(people)) return { error: "locked" };
  const a = Number(rawA);
  const b = Number(rawB);
  if (!a || !b) return { error: "pair" };
  if (a === b) return { error: "self" };
  if (!people.some((person) => person.id === a) || !people.some((person) => person.id === b)) {
    return { error: "missing" };
  }
  const blocked = blockedSet(db, gathering.id);
  const forward = `${a}:${b}`;
  const back = `${b}:${a}`;
  if (blocked.has(forward) && blocked.has(back)) return { ok: true };
  blocked.add(forward);
  blocked.add(back);
  if (!solvable(people, blocked)) return { error: "impossible" };
  const key = pairKey(a, b);
  const insert = db.prepare(
    "INSERT OR IGNORE INTO exclusions (gathering_id, person_id, blocked_id, pair_key) VALUES (?, ?, ?, ?)",
  );
  insert.run(gathering.id, a, b, key);
  insert.run(gathering.id, b, a, key);
  return { ok: true };
}

export function removeRule(db, organizerToken, rawKey) {
  const gathering = gatheringRow(db, organizerToken);
  if (!gathering) return { error: "missing-gathering" };
  const people = peopleRows(db, gathering.id);
  if (isLocked(people)) return { error: "locked" };
  db.prepare("DELETE FROM exclusions WHERE gathering_id = ? AND pair_key = ?").run(
    gathering.id,
    String(rawKey ?? ""),
  );
  return { ok: true };
}

export function openDraw(db, organizerToken) {
  const gathering = gatheringRow(db, organizerToken);
  if (!gathering) return { error: "missing-gathering" };
  if (gathering.opened_at) return { ok: true };
  const people = peopleRows(db, gathering.id);
  if (people.length < 2) return { error: "need-two" };
  if (!solvable(people, blockedSet(db, gathering.id))) return { error: "unsolvable" };
  db.prepare("UPDATE gatherings SET opened_at = ? WHERE id = ?").run(now(), gathering.id);
  return { ok: true };
}

export function deleteGathering(db, organizerToken) {
  const gathering = gatheringRow(db, organizerToken);
  if (!gathering) return { error: "missing-gathering" };
  db.prepare("UPDATE people SET recipient_id = NULL WHERE gathering_id = ?").run(gathering.id);
  db.prepare("DELETE FROM gatherings WHERE id = ?").run(gathering.id);
  return { ok: true };
}

function personContext(db, personToken) {
  const person = db.prepare("SELECT * FROM people WHERE token = ?").get(personToken);
  if (!person) return null;
  const gathering = db.prepare("SELECT * FROM gatherings WHERE id = ?").get(person.gathering_id);
  return { person, gathering };
}

export function getParcel(db, personToken) {
  const found = personContext(db, personToken);
  if (!found) return null;
  const { person, gathering } = found;
  let match = null;
  if (person.recipient_id) {
    match = db.prepare("SELECT name FROM people WHERE id = ?").get(person.recipient_id)?.name ?? null;
  }
  return {
    token: person.token,
    gathering: gathering.name,
    person: person.name,
    opened: Boolean(gathering.opened_at),
    torn: Boolean(person.drawn_at),
    match,
  };
}

export function tearParcel(db, personToken) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const found = personContext(db, personToken);
    if (!found) {
      db.exec("ROLLBACK");
      return { error: "missing" };
    }
    const { person, gathering } = found;
    if (person.recipient_id) {
      const match = db.prepare("SELECT name FROM people WHERE id = ?").get(person.recipient_id).name;
      db.exec("COMMIT");
      return { ok: true, name: match, already: true, person: person.name, gathering: gathering.name };
    }
    if (!gathering.opened_at) {
      db.exec("ROLLBACK");
      return { error: "closed" };
    }
    const people = peopleRows(db, gathering.id);
    const choices = validRecipientIds(people, blockedSet(db, gathering.id), person.id);
    if (choices.length === 0) {
      db.exec("ROLLBACK");
      return { error: "stuck" };
    }
    const recipientId = choices[randomInt(choices.length)];
    const updated = db
      .prepare(
        "UPDATE people SET recipient_id = ?, drawn_at = ? WHERE id = ? AND recipient_id IS NULL",
      )
      .run(recipientId, now(), person.id);
    if (Number(updated.changes) !== 1) {
      db.exec("ROLLBACK");
      const again = personContext(db, personToken);
      if (!again?.person.recipient_id) return { error: "stuck" };
      const match = db.prepare("SELECT name FROM people WHERE id = ?").get(again.person.recipient_id).name;
      return {
        ok: true,
        name: match,
        already: true,
        person: again.person.name,
        gathering: again.gathering.name,
      };
    }
    const match = db.prepare("SELECT name FROM people WHERE id = ?").get(recipientId).name;
    db.exec("COMMIT");
    return { ok: true, name: match, already: false, person: person.name, gathering: gathering.name };
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // The transaction is already closed.
    }
    throw error;
  }
}
