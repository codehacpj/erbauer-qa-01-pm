import test from "node:test";
import assert from "node:assert/strict";
import { WorkspaceService } from "../src/projects.js";
import { getUpgradePrompt } from "../src/uiCopy.js";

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
  assert.doesNotMatch(blocked.upgradePrompt.body, /3/);
});

test("pro plan allows creating multiple projects", () => {
  const svc = new WorkspaceService({ planId: "pro" });
  for (let i = 1; i <= 6; i++) {
    assert.equal(svc.createProject({ name: `P${i}` }).ok, true);
  }
  assert.equal(svc.listProjects().length, 6);
});

test("upgrade prompt copy references free limit", () => {
  const prompt = getUpgradePrompt("free", 5);
  assert.equal(prompt.cta, "Upgrade to Pro");
  assert.equal(
    prompt.body,
    "You have reached the Free plan limit of 5 projects (5/5 used). Upgrade to Pro for up to 25 projects.",
  );
});

test("upgrade prompt for non-free plan uses plan limit copy", () => {
  const prompt = getUpgradePrompt("pro", 25);
  assert.equal(prompt.title, "Plan limit reached");
  assert.equal(prompt.body, "Your Pro plan allows up to 25 projects.");
  assert.equal(prompt.cta, "Contact Sales");
});
