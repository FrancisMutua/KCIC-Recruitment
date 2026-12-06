import test from "node:test";
import assert from "node:assert/strict";
import { formDate, signatureMatches } from "./declaration.js";

test("signature needs the first and last names in any order and case", () => {
  assert.equal(signatureMatches("Francis Muthoka Mutua", "Francis", "Mutua"), true);
  assert.equal(signatureMatches("  mutua   FRANCIS ", "Francis", "Mutua"), true);
  assert.equal(signatureMatches("Francis", "Francis", "Mutua"), false);
  assert.equal(signatureMatches("Fran Mutua", "Francis", "Mutua"), false);
  assert.equal(signatureMatches("", "Francis", "Mutua"), false);
  assert.equal(signatureMatches("Anyone", "", ""), false);
});

test("dates show as dd-mm-yyyy", () => {
  assert.equal(formDate("2026-12-06"), "06-12-2026");
  assert.equal(formDate(new Date(2026, 0, 5)), "05-01-2026");
  assert.equal(formDate(""), "");
});
