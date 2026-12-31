export const PLANS = {
  free: {
    id: "free",
    name: "Free",
    maxProjects: 3,
    maxMembers: 2,
    csvExport: false,
  },
  pro: {
    id: "pro",
    name: "Pro",
    maxProjects: 25,
    maxMembers: 15,
    csvExport: true,
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    maxProjects: Infinity,
    maxMembers: Infinity,
    csvExport: true,
  },
};

export function getPlan(planId) {
  const plan = PLANS[planId];
  if (!plan) throw new Error(`Unknown plan: ${planId}`);
  return plan;
}
