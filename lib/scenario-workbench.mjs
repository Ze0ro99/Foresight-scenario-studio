const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const SENSITIVE_QUERY_KEY = /(?:^|[_-])(token|access_token|refresh_token|secret|password|passwd|api_key|apikey|signature|sig|session|auth|code|key)(?:$|[_-])/i;

export function cleanScenarioText(value, maxLength = 1000) {
  return String(value ?? "").replace(CONTROL, "").trim().slice(0, maxLength);
}

export function normalizeEvidenceReference(value) {
  const raw = cleanScenarioText(value, 2048);
  if (!raw) return { ok: true, url: null, redactedQueryKeys: [] };
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return { ok: false, reason: "unsupported_scheme" };
    if (url.username || url.password) return { ok: false, reason: "embedded_credentials" };
    const redactedQueryKeys = [];
    for (const key of new Set(url.searchParams.keys())) {
      if (SENSITIVE_QUERY_KEY.test(key)) {
        url.searchParams.set(key, "REDACTED");
        redactedQueryKeys.push(key.slice(0, 80));
      }
    }
    url.hash = "";
    return { ok: true, url: url.toString(), redactedQueryKeys };
  } catch {
    return { ok: false, reason: "invalid_url" };
  }
}

export function summarizeScenarioEvidence(evidence) {
  const summary = {
    total: 0,
    supports: 0,
    challenges: 0,
    context: 0,
    past: 0,
    current: 0,
    future: 0
  };
  for (const item of Array.isArray(evidence) ? evidence : []) {
    summary.total += 1;
    if (item?.stance === "supports") summary.supports += 1;
    else if (item?.stance === "challenges") summary.challenges += 1;
    else summary.context += 1;
    if (item?.timeframe === "past") summary.past += 1;
    else if (item?.timeframe === "future") summary.future += 1;
    else summary.current += 1;
  }
  return summary;
}

export function normalizeScenarioDraft(input = {}) {
  const assumptions = Array.isArray(input.assumptions)
    ? input.assumptions.map(value => cleanScenarioText(value, 500)).filter(Boolean).slice(0, 20)
    : [];
  const evidence = Array.isArray(input.evidence)
    ? input.evidence.slice(0, 40).map(item => {
        const reference = normalizeEvidenceReference(item?.referenceUrl);
        if (!reference.ok) return null;
        const stance = ["supports", "challenges", "context"].includes(item?.stance) ? item.stance : "context";
        const timeframe = ["past", "current", "future"].includes(item?.timeframe) ? item.timeframe : "current";
        return {
          id: cleanScenarioText(item?.id, 80),
          label: cleanScenarioText(item?.label, 160),
          referenceUrl: reference.url,
          stance,
          timeframe,
          observedDate: cleanScenarioText(item?.observedDate, 32),
          note: cleanScenarioText(item?.note, 800)
        };
      }).filter(item => item && item.label)
    : [];
  return Object.freeze({
    title: cleanScenarioText(input.title, 160),
    hypothesis: cleanScenarioText(input.hypothesis, 2000),
    horizon: cleanScenarioText(input.horizon, 80),
    assumptions,
    evidence,
    probability: null,
    confidence: null,
    calibrated: false,
    epistemicClass: "speculative",
    execution: "draft_only"
  });
}
