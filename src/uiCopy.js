import { getPlan } from "./plans.js";

export function getUpgradePrompt(planId, currentCount) {
  const plan = getPlan(planId);
  if (planId === "free") {
    const pro = getPlan("pro");
    return {
      title: "Project limit reached",
      body: `You have reached the Free plan limit of ${plan.maxProjects} projects (${currentCount}/${plan.maxProjects} used). Upgrade to Pro for up to ${pro.maxProjects} projects.`,
      cta: "Upgrade to Pro",
    };
  }
  return {
    title: "Plan limit reached",
    body: `Your ${plan.name} plan allows up to ${plan.maxProjects} projects.`,
    cta: "Contact Sales",
  };
}
