import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { randomInt } from "node:crypto";
import { solvable, validRecipientIds } from "../src/draw.js";

function people(names) {
  return names.map((name, index) => ({ id: index + 1, name, recipientId: null }));
}

function block(pairs) {
  const blocked = new Set();
  for (const [a, b] of pairs) {
    blocked.add(`${a}:${b}`);
    blocked.add(`${b}:${a}`);
  }
  return blocked;
}

describe("a fair draw", () => {
  it("needs two people", () => {
    assert.equal(solvable(people(["Ada"]), new Set()), false);
    assert.equal(solvable(people(["Ada", "Bo"]), new Set()), true);
  });

  it("refuses a couple who are the whole gathering", () => {
    assert.equal(solvable(people(["Ada", "Bo"]), block([[1, 2]])), false);
  });

  it("allows a couple inside a larger family", () => {
    assert.equal(solvable(people(["Ada", "Bo", "Cy", "Di"]), block([[1, 2], [3, 4]])), true);
  });

  it("refuses a person blocked from everyone else", () => {
    assert.equal(solvable(people(["Ada", "Bo", "Cy"]), block([[1, 2], [1, 3]])), false);
  });

  it("only offers recipients that leave a finishable draw", () => {
    const family = people(["Ada", "Bo", "Cy"]);
    family[0].recipientId = 2;
    assert.deepEqual(validRecipientIds(family, new Set(), 2), [3]);
    assert.deepEqual(validRecipientIds(family, new Set(), 3), [1]);
  });

  it("finishes every order without self-matches or broken rules", () => {
    const names = ["Ada", "Bo", "Cy", "Di", "Ed"];
    for (let run = 0; run < 30; run += 1) {
      const family = people(names);
      const rules = block([[1, 2]]);
      const order = family.map((person) => person.id);
      for (let i = order.length - 1; i > 0; i -= 1) {
        const swap = randomInt(i + 1);
        [order[i], order[swap]] = [order[swap], order[i]];
      }
      for (const giverId of order) {
        const choices = validRecipientIds(family, rules, giverId);
        assert.ok(choices.length > 0, `no choice for ${giverId}`);
        const pick = choices[randomInt(choices.length)];
        assert.notEqual(pick, giverId);
        assert.equal(rules.has(`${giverId}:${pick}`), false);
        family.find((person) => person.id === giverId).recipientId = pick;
      }
      const taken = new Set(family.map((person) => person.recipientId));
      assert.equal(taken.size, family.length);
    }
  });
});
