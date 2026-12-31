import test from "node:test";
import assert from "node:assert/strict";
import { WorkspaceService } from "../src/projects.js";
import { getUpgradePrompt } from "../src/uiCopy.js";
import { PLANS } from "../src/plans.js";

test("free plan allows 5 projects and blocks the 6th with upgrade prompt", () => {
  const svc = new WorkspaceService({ planId: "free" });
  for (let i = 1; i <= 5; i++) {
    assert.equal(svc.createProject({ name: `P${i}` }).ok, true);
  }
  const blocked = svc.createProject({ name: "P6" });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.code, "PROJECT_LIMIT_REACHED");
  assert.match(blocked.upgradePrompt.body, /5 projects/);
  assert.match(blocked.upgradePrompt.body, /5\/5/);
});

test("pro plan allows more than 3 projects", () => {
  const svc = new WorkspaceService({ planId: "pro" });
  for (let i = 1; i <= 6; i++) {
    assert.equal(svc.createProject({ name: `P${i}` }).ok, true);
  }
  assert.equal(svc.listProjects().length, 6);
});

test("upgrade prompt copy references free limit", () => {
  const prompt = getUpgradePrompt("free", 5);
  assert.equal(prompt.cta, "Upgrade to Pro");
  assert.match(prompt.body, /limit of 5 projects \(5\/5 used\)/);
  assert.match(prompt.body, /25 projects/);
});

test("upgrade prompt body tracks PLANS.free.maxProjects", () => {
  const original = PLANS.free.maxProjects;
  try {
    PLANS.free.maxProjects = 7;
    const prompt = getUpgradePrompt("free", 7);
    assert.match(prompt.body, /limit of 7 projects \(7\/7 used\)/);
  } finally {
    PLANS.free.maxProjects = original;
  }
});

test("free plan CSV export is rejected", () => {
  const svc = new WorkspaceService({ planId: "free" });
  svc.createProject({ name: "A" });
  assert.deepEqual(svc.exportProjectsCsv(), {
    ok: false,
    code: "CSV_EXPORT_NOT_ALLOWED",
  });
});

test("pro plan CSV export has header and rows without trailing newline", () => {
  const svc = new WorkspaceService({ planId: "pro" });
  svc.createProject({ name: "Alpha", owner: "ann" });
  svc.createProject({ name: "Beta" });
  const res = svc.exportProjectsCsv();
  assert.equal(res.ok, true);
  assert.equal(
    res.csv,
    [
      "id,name,owner,createdAt",
      "prj_1,Alpha,ann,2026-12-01T00:00:00Z",
      "prj_2,Beta,unassigned,2026-12-01T00:00:00Z",
    ].join("\n"),
  );
});

test("CSV export escapes commas, quotes and newlines per RFC 4180", () => {
  const svc = new WorkspaceService({ planId: "pro" });
  svc.createProject({ name: 'Say "hi", world', owner: "a\nb" });
  const res = svc.exportProjectsCsv();
  assert.equal(
    res.csv,
    'id,name,owner,createdAt\nprj_1,"Say ""hi"", world","a\nb",2026-12-01T00:00:00Z',
  );
});

test("CSV export of an empty project list is the header only", () => {
  const svc = new WorkspaceService({ planId: "pro" });
  assert.deepEqual(svc.exportProjectsCsv(), {
    ok: true,
    csv: "id,name,owner,createdAt",
  });
});
