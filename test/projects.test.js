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
