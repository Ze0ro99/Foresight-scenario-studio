import test from "node:test";
import assert from "node:assert/strict";
import {
  cleanScenarioText,
  normalizeEvidenceReference,
  normalizeScenarioDraft,
  summarizeScenarioEvidence
} from "../lib/scenario-workbench.mjs";

test("scenario text is bounded and removes control characters", () => {
  assert.equal(cleanScenarioText("  alpha\u0000  beta  ", 20), "alpha  beta");
  assert.equal(cleanScenarioText("abcdefgh", 4), "abcd");
});

test("evidence references accept only absolute HTTP(S) URLs without credentials", () => {
  assert.equal(normalizeEvidenceReference("").url, null);
  assert.equal(normalizeEvidenceReference("javascript:alert(1)").ok, false);
  assert.equal(normalizeEvidenceReference("https://user:secret@example.org").ok, false);
  assert.equal(normalizeEvidenceReference("not a URL").ok, false);
  assert.equal(normalizeEvidenceReference("https://example.org/source").url, "https://example.org/source");
});

test("sensitive query values and fragments are removed from saved references", () => {
  const result = normalizeEvidenceReference("https://example.org/item?view=full&access_token=VERY_SECRET#private");
  assert.equal(result.ok, true);
  assert.equal(result.url.includes("VERY_SECRET"), false);
  assert.equal(result.url.includes("#private"), false);
  assert.deepEqual(result.redactedQueryKeys, ["access_token"]);
  assert.match(result.url, /access_token=REDACTED/);
});

test("comparison counts user tags only and produces no probability or confidence", () => {
  const evidence = [
    { stance: "supports", timeframe: "past" },
    { stance: "challenges", timeframe: "current" },
    { stance: "context", timeframe: "future" }
  ];
  assert.deepEqual(summarizeScenarioEvidence(evidence), {
    total: 3, supports: 1, challenges: 1, context: 1, past: 1, current: 1, future: 1
  });
  const draft = normalizeScenarioDraft({
    title: "Draft",
    hypothesis: "Possible outcome",
    assumptions: ["First", "Second"],
    evidence: [{ label: "User reference", referenceUrl: "https://example.org?token=secret", stance: "supports", timeframe: "future" }]
  });
  assert.equal(draft.probability, null);
  assert.equal(draft.confidence, null);
  assert.equal(draft.calibrated, false);
  assert.equal(draft.evidence[0].referenceUrl, "https://example.org/?token=REDACTED");
});
