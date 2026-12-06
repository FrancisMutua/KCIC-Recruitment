import test from "node:test";
import assert from "node:assert/strict";
import { advertLines, advertRows, closingLabel, daysLeft, displayDate, fixText, jobOverview } from "./jobAdvert.js";

test("numbering and colon prefixes are removed without exposing requirement codes", () => {
  assert.deepEqual(advertLines([
    { code: "0", description: "0: A degree" },
    { Description: "  2. Experience\n• Communication\n- Teamwork" },
    { description: " \n " }, { description: ": Integrity" }
  ]), ["A degree", "Experience", "Communication", "Teamwork", "Integrity"]);
});

test("genuine quantities and unicode punctuation remain unchanged", () => {
  assert.deepEqual(advertLines([
    { description: "3 years’ experience" }, { description: "3.5 years of experience" }
  ]), ["3 years’ experience", "3.5 years of experience"]);
});

test("actual and SOAP string arrays are supported; malformed JSON is explicit", () => {
  assert.deepEqual(advertRows('[{"Description":"Certificate"}]'), [{ Description: "Certificate" }]);
  assert.deepEqual(advertRows([]), []);
  assert.throws(() => advertRows("broken"), SyntaxError);
});

test("job overview drops blank values and labels department dimensions", () => {
  const rows = jobOverview({
    documentNo: "EMP-REQ_0001", jobRefNo: "", vacancy: 1, contractType: "Contract", jobGrade: "  ",
    openTo: "Both", startDate: "2026-12-02", endDate: "2027-02-04",
    dimensions: [{ label: "Department", value: "Finance & Administration" }],
  });
  assert.deepEqual(rows, [
    ["Reference", "EMP-REQ_0001"], ["Department", "Finance & Administration"], ["Contract", "Contract"],
    ["Vacancies", "1"], ["Open to", "Internal and external candidates"],
    ["Posted", "2 Dec 2026"], ["Closing date", "4 Feb 2027"],
  ]);
});

test("closing countdown counts whole days to the end of the closing date", () => {
  const now = new Date(2026, 11, 6, 18, 30);
  assert.equal(closingLabel(daysLeft("2026-12-06", now)), "Closes today");
  assert.equal(closingLabel(daysLeft("2026-12-07", now)), "1 day left");
  assert.equal(closingLabel(daysLeft("2027-02-04", now)), "60 days left");
  assert.equal(closingLabel(daysLeft("2026-12-05", now)), "Closed");
  assert.equal(daysLeft("", now), null);
  assert.equal(displayDate("bad"), "");
});

test("mis-decoded dashes and quotes are repaired", () => {
  assert.deepEqual(advertLines([{ description: "1. 1ËÇô3 years of acute care or hospital nursing experience preferred (New graduates welcome to apply for our Nurse Residency Program)." }]),
    ["1–3 years of acute care or hospital nursing experience preferred (New graduates welcome to apply for our Nurse Residency Program)."]);
  assert.equal(fixText("Registered Nurse (RN) ËÇô Inpatient Care"), "Registered Nurse (RN) – Inpatient Care");
  assert.equal(fixText("1â€“3 yearsâ€™ work"), "1–3 years’ work");
  assert.equal(fixText(null), "");
});
