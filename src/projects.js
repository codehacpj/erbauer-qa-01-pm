import { getPlan } from "./plans.js";
import { getUpgradePrompt } from "./uiCopy.js";

export class WorkspaceService {
  constructor({ planId = "free", projects = [] } = {}) {
    this.planId = planId;
    this.projects = [...projects];
  }

  canCreateProject() {
    const plan = getPlan(this.planId);
    return this.projects.length < plan.maxProjects;
  }

  createProject({ name, owner = "unassigned" }) {
    if (!name || !name.trim()) {
      return { ok: false, error: "Project name is required" };
    }
    if (!this.canCreateProject()) {
      return {
        ok: false,
        code: "PROJECT_LIMIT_REACHED",
        upgradePrompt: getUpgradePrompt(this.planId, this.projects.length),
      };
    }
    const project = {
      id: `prj_${this.projects.length + 1}`,
      name: name.trim(),
      owner,
      createdAt: "2026-12-01T00:00:00Z",
    };
    this.projects.push(project);
    return { ok: true, project };
  }

  listProjects() {
    return [...this.projects];
  }

  exportProjectsCsv() {
    if (!getPlan(this.planId).csvExport) {
      return { ok: false, code: "CSV_EXPORT_NOT_ALLOWED" };
    }
    const columns = ["id", "name", "owner", "createdAt"];
    const rows = this.projects.map((project) =>
      columns.map((column) => escapeCsvField(project[column])).join(","),
    );
    return { ok: true, csv: [columns.join(","), ...rows].join("\n") };
  }
}

function escapeCsvField(value) {
  const text = String(value ?? "");
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}
