import { test } from "node:test";
import assert from "node:assert/strict";
import { rememberPendingApplication, takePendingApplication } from "./applyForJob.js";

const memory = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
};

test("a remembered advert is returned once", () => {
  const storage = memory();
  rememberPendingApplication({ jobId: "JOB-0032", documentNo: "EMP-REQ_0005" }, storage, 1000);
  assert.deepEqual(takePendingApplication(storage, 2000), { jobId: "JOB-0032", documentNo: "EMP-REQ_0005" });
  assert.equal(takePendingApplication(storage, 2000), null);
});

test("an old or missing advert is ignored", () => {
  const storage = memory();
  assert.equal(takePendingApplication(storage), null);
  rememberPendingApplication({ jobId: "JOB-0032", documentNo: "EMP-REQ_0005" }, storage, 0);
  assert.equal(takePendingApplication(storage, 3 * 24 * 60 * 60 * 1000), null);
  storage.setItem("pendingApplication", "not json");
  assert.equal(takePendingApplication(storage), null);
});
