import test from "node:test";
import assert from "node:assert/strict";
import { createScenarioDraft } from "../lib/domain.mjs";
import { getPiApiBase } from "../lib/portal-contract.mjs";

test("scenario drafts never fabricate probability or calibration", () => {
  const draft = createScenarioDraft({ title:"Scenario", narrative:"An explicit hypothesis", sources:["https://example.org/a","javascript:alert(1)"] });
  assert.equal(draft.probability, null);
  assert.equal(draft.confidence, null);
  assert.equal(draft.calibrated, false);
  assert.equal(draft.epistemicClass, "speculative");
  assert.deepEqual(draft.sources, ["https://example.org/a"]);
});
test("network selection is independent and closed when unset", () => {
  assert.equal(getPiApiBase("mainnet", {PI_MAINNET_API_BASE_URL:"https://main.example"}), "https://main.example");
  assert.equal(getPiApiBase("testnet", {PI_MAINNET_API_BASE_URL:"https://main.example"}), null);
});
