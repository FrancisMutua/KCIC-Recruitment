import { test } from "node:test";
import assert from "node:assert/strict";
import { isYes, withYesNoAsBooleans } from "./fieldRules.js";

test("yes/no answers become booleans", () => {
  for (const value of [true, "true", "Yes", "YES", 1, " yes "]) assert.equal(isYes(value), true, String(value));
  for (const value of [false, "", null, undefined, "false", "No", 0]) assert.equal(isYes(value), false, String(value));
});

test("only yes/no fields are converted", () => {
  const sections = [{ fields: [{ name: "relativeAtKCIC", type: "yesno" }, { name: "languagesProficientIn" }, { name: "accTerrorism", type: "yesno" }] }];
  assert.deepEqual(
    withYesNoAsBooleans(sections, { relativeAtKCIC: "", languagesProficientIn: "English", accTerrorism: "Yes", other: "" }),
    { relativeAtKCIC: false, languagesProficientIn: "English", accTerrorism: true, other: "" },
  );
});
