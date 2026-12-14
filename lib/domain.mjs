export function createScenarioDraft(input = {}) {
  const title = String(input.title ?? "").trim().slice(0, 160);
  const narrative = String(input.narrative ?? "").trim().slice(0, 4000);
  const sources = Array.isArray(input.sources) ? input.sources.filter(value => typeof value === "string" && value.startsWith("https://")).slice(0, 40) : [];
  return Object.freeze({
    title,
    narrative,
    sources,
    probability: null,
    confidence: null,
    epistemicClass: "speculative",
    assumptions: [],
    counterEvidence: [],
    methodologyVersion: null,
    calibrated: false,
    execution: "draft_only"
  });
}
