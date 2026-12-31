import test from "node:test";
import assert from "node:assert/strict";
import { WorkspaceService } from "../src/projects.js";
import { getUpgradePrompt } from "../src/uiCopy.js";

test("free plan allows 3 projects and blocks the 4th with upgrade prompt", () => {
  const svc = new WorkspaceService({ planId: "free" });
  assert.equal(svc.createProject({ name: "Alpha" }).ok, true);
  assert.equal(svc.createProject({ name: "Beta" }).ok, true);
  assert.equal(svc.createProject({ name: "Gamma" }).ok, true);
  const blocked = svc.createProject({ name: "Delta" });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.code, "PROJECT_LIMIT_REACHED");
  assert.match(blocked.upgradePrompt.body, /3 projects/);
});

test("pro plan allows more than 3 projects", () => {
  const svc = new WorkspaceService({ planId: "pro" });
  for (let i = 1; i <= 6; i++) {
    assert.equal(svc.createProject({ name: `P${i}` }).ok, true);
  }
  assert.equal(svc.listProjects().length, 6);
});

test("upgrade prompt copy references free limit", () => {
  const prompt = getUpgradePrompt("free", 3);
  assert.equal(prompt.cta, "Upgrade to Pro");
});
