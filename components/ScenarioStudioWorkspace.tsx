"use client";

import { useMemo, useState } from "react";
import {
  cleanScenarioText,
  normalizeEvidenceReference,
  normalizeScenarioDraft,
  summarizeScenarioEvidence
} from "@/lib/scenario-workbench.mjs";

type Stance = "supports" | "challenges" | "context";
type Timeframe = "past" | "current" | "future";
type Evidence = {
  id: string;
  label: string;
  referenceUrl: string | null;
  stance: Stance;
  timeframe: Timeframe;
  observedDate: string | null;
  note: string;
};
type Scenario = {
  id: string;
  title: string;
  hypothesis: string;
  horizon: string;
  assumptions: string[];
  evidence: Evidence[];
};

const initialScenario: Scenario = {
  id: "scenario-1",
  title: "Untitled scenario",
  hypothesis: "",
  horizon: "30 days",
  assumptions: [],
  evidence: []
};

export default function ScenarioStudioWorkspace() {
  const [scenarios, setScenarios] = useState<Scenario[]>([initialScenario]);
  const [selectedId, setSelectedId] = useState(initialScenario.id);
  const [assumption, setAssumption] = useState("");
  const [evidenceLabel, setEvidenceLabel] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [evidenceNote, setEvidenceNote] = useState("");
  const [evidenceDate, setEvidenceDate] = useState("");
  const [stance, setStance] = useState<Stance>("context");
  const [timeframe, setTimeframe] = useState<Timeframe>("current");
  const [error, setError] = useState("");

  const selected = scenarios.find(item => item.id === selectedId) ?? scenarios[0];
  const selectedSummary = useMemo(
    () => summarizeScenarioEvidence(selected.evidence),
    [selected.evidence]
  );

  function updateSelected(patch: Partial<Scenario>) {
    setScenarios(current => current.map(item =>
      item.id === selected.id ? { ...item, ...patch } : item
    ));
  }

  function addScenario() {
    const id = crypto.randomUUID();
    const next: Scenario = {
      id,
      title: "Scenario " + (scenarios.length + 1),
      hypothesis: "",
      horizon: "30 days",
      assumptions: [],
      evidence: []
    };
    setScenarios(current => [...current, next]);
    setSelectedId(id);
    setError("");
  }

  function removeSelected() {
    if (scenarios.length === 1) {
      setScenarios([{ ...initialScenario }]);
      setSelectedId(initialScenario.id);
      return;
    }
    const remaining = scenarios.filter(item => item.id !== selected.id);
    setScenarios(remaining);
    setSelectedId(remaining[0].id);
  }

  function addAssumption(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = cleanScenarioText(assumption, 500);
    if (!value) {
      setError("Enter an assumption before adding it.");
      return;
    }
    if (selected.assumptions.length >= 20) {
      setError("A scenario can contain up to 20 assumptions.");
      return;
    }
    updateSelected({ assumptions: [...selected.assumptions, value] });
    setAssumption("");
    setError("");
  }

  function addEvidence(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const label = cleanScenarioText(evidenceLabel, 160);
    if (!label) {
      setError("Give the evidence item a short label.");
      return;
    }
    if (selected.evidence.length >= 40) {
      setError("A scenario can contain up to 40 evidence references.");
      return;
    }
    const reference = normalizeEvidenceReference(evidenceUrl);
    if (!reference.ok) {
      setError("Use an absolute HTTP or HTTPS reference without embedded credentials.");
      return;
    }
    const next: Evidence = {
      id: crypto.randomUUID(),
      label,
      referenceUrl: reference.url,
      stance,
      timeframe,
      observedDate: evidenceDate || null,
      note: cleanScenarioText(evidenceNote, 800)
    };
    updateSelected({ evidence: [...selected.evidence, next] });
    setEvidenceLabel("");
    setEvidenceUrl("");
    setEvidenceNote("");
    setEvidenceDate("");
    setError("");
  }

  function exportDraft() {
    const payload = {
      schemaVersion: 1,
      exportedAtUtc: new Date().toISOString(),
      disclosure: "User-authored draft. Evidence references are not independently verified. No probabilities or calibrated forecasts are generated.",
      scenarios: scenarios.map(item => normalizeScenarioDraft(item))
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = "foresight-scenario-draft.json";
    anchor.click();
    URL.revokeObjectURL(href);
  }

  const comparison = scenarios.map(item => ({
    scenario: item,
    summary: summarizeScenarioEvidence(item.evidence)
  }));

  return (
    <main className="page" dir="ltr">
      <div className="top">FORESIGHT PATHS · SCENARIO STUDIO</div>
      <section className="card scenario-card">
        <div className="scenario-heading">
          <div>
            <p>LOCAL, USER-CONTROLLED WORKSPACE</p>
            <h1>Foresight Scenario Studio</h1>
            <p>Structure competing hypotheses, assumptions and time-stamped references without pretending a draft is a forecast.</p>
          </div>
          <button type="button" className="scenario-primary" onClick={exportDraft}>Export JSON</button>
        </div>

        <div className="scenario-disclosure">
          <strong>Draft only · no probability scores · no server upload</strong>
          <span>Evidence links are supplied by you and are not checked for authenticity. Your work stays in this browser session until you export it; refreshing the page clears unsaved drafts.</span>
        </div>

        <div className="scenario-toolbar">
          <span>{scenarios.length} scenario{scenarios.length === 1 ? "" : "s"}</span>
          <button type="button" onClick={addScenario}>+ Add scenario</button>
        </div>

        <div className="scenario-workspace">
          <aside className="scenario-list" aria-label="Scenario list">
            {scenarios.map((item, index) => (
              <button
                type="button"
                className={item.id === selected.id ? "scenario-choice active" : "scenario-choice"}
                key={item.id}
                onClick={() => { setSelectedId(item.id); setError(""); }}
              >
                <small>SCENARIO {index + 1}</small>
                <strong>{item.title || "Untitled scenario"}</strong>
                <span>{item.evidence.length} user reference{item.evidence.length === 1 ? "" : "s"}</span>
              </button>
            ))}
          </aside>

          <div className="scenario-editor">
            <div className="scenario-form-grid">
              <label>
                Scenario title
                <input maxLength={160} value={selected.title} onChange={event => updateSelected({ title: event.target.value })} />
              </label>
              <label>
                Time horizon
                <select value={selected.horizon} onChange={event => updateSelected({ horizon: event.target.value })}>
                  <option>7 days</option>
                  <option>30 days</option>
                  <option>90 days</option>
                  <option>6 months</option>
                  <option>12 months</option>
                  <option>Open-ended</option>
                </select>
              </label>
            </div>

            <label className="scenario-field">
              Hypothesis / narrative
              <textarea rows={4} maxLength={2000} value={selected.hypothesis} onChange={event => updateSelected({ hypothesis: event.target.value })} placeholder="Describe the scenario as a hypothesis. Separate what is observed from what is assumed." />
            </label>

            <section className="scenario-section">
              <div className="scenario-section-head">
                <div><h2>Assumptions</h2><p>Record what must be true for this scenario to unfold.</p></div>
                <span>{selected.assumptions.length}/20</span>
              </div>
              <form className="scenario-inline-form" onSubmit={addAssumption}>
                <input maxLength={500} value={assumption} onChange={event => setAssumption(event.target.value)} placeholder="Add one explicit assumption" />
                <button type="submit" disabled={selected.assumptions.length >= 20}>Add</button>
              </form>
              {selected.assumptions.length ? (
                <ul className="scenario-assumptions">
                  {selected.assumptions.map((value, index) => (
                    <li key={index}>
                      <span>{value}</span>
                      <button type="button" aria-label="Remove assumption" onClick={() => updateSelected({ assumptions: selected.assumptions.filter((_, i) => i !== index) })}>Remove</button>
                    </li>
                  ))}
                </ul>
              ) : <p className="scenario-empty">No assumptions recorded yet.</p>}
            </section>

            <section className="scenario-section">
              <div className="scenario-section-head">
                <div><h2>Evidence timeline</h2><p>Tag each user-supplied reference by its relationship to the hypothesis and time frame.</p></div>
                <span>{selected.evidence.length}/40</span>
              </div>
              <form className="scenario-evidence-form" onSubmit={addEvidence}>
                <label>Reference label<input maxLength={160} required value={evidenceLabel} onChange={event => setEvidenceLabel(event.target.value)} placeholder="e.g. central bank statement" /></label>
                <label>Source URL (optional)<input type="url" value={evidenceUrl} onChange={event => setEvidenceUrl(event.target.value)} placeholder="https://example.org/source" /></label>
                <div className="scenario-form-grid three">
                  <label>Relation to hypothesis
                    <select value={stance} onChange={event => setStance(event.target.value as Stance)}>
                      <option value="supports">Supports</option>
                      <option value="challenges">Challenges</option>
                      <option value="context">Context only</option>
                    </select>
                  </label>
                  <label>Time frame
                    <select value={timeframe} onChange={event => setTimeframe(event.target.value as Timeframe)}>
                      <option value="past">Past</option>
                      <option value="current">Current</option>
                      <option value="future">Future / planned</option>
                    </select>
                  </label>
                  <label>Observation date<input type="date" value={evidenceDate} onChange={event => setEvidenceDate(event.target.value)} /></label>
                </div>
                <label>Analyst note (optional)<textarea rows={2} maxLength={800} value={evidenceNote} onChange={event => setEvidenceNote(event.target.value)} placeholder="What does this reference say, and what does it not establish?" /></label>
                <button type="submit" className="scenario-primary" disabled={selected.evidence.length >= 40}>Add reference</button>
              </form>

              {selected.evidence.length ? (
                <div className="scenario-evidence-list">
                  {selected.evidence.map(item => (
                    <article className="scenario-evidence" key={item.id}>
                      <div className="scenario-evidence-meta">
                        <span className={"scenario-tag " + item.stance}>{item.stance.replaceAll("_", " ")}</span>
                        <span>{item.timeframe}{item.observedDate ? " · " + item.observedDate : ""}</span>
                      </div>
                      <strong>{item.label}</strong>
                      {item.note ? <p>{item.note}</p> : null}
                      {item.referenceUrl ? <a href={item.referenceUrl} target="_blank" rel="noopener noreferrer">{item.referenceUrl}</a> : <small>No URL supplied</small>}
                      <button type="button" onClick={() => updateSelected({ evidence: selected.evidence.filter(evidence => evidence.id !== item.id) })}>Remove reference</button>
                    </article>
                  ))}
                </div>
              ) : <p className="scenario-empty">No references added. An empty timeline is not evidence of absence.</p>}
            </section>

            {error ? <p className="scenario-error" role="alert">{error}</p> : null}
            <button type="button" className="scenario-danger" onClick={removeSelected}>Delete this scenario</button>
          </div>
        </div>
      </section>

      <section className="card scenario-compare">
        <div className="scenario-section-head"><div><h2>Scenario comparison</h2><p>Counts reflect your tags only; they are not evidence grades, confidence scores or probabilities.</p></div></div>
        <div className="scenario-table-wrap">
          <table className="scenario-table">
            <thead><tr><th>Scenario</th><th>Horizon</th><th>Assumptions</th><th>Supports</th><th>Challenges</th><th>Context</th><th>Past / Current / Future</th></tr></thead>
            <tbody>
              {comparison.map(({ scenario, summary }) => (
                <tr key={scenario.id}>
                  <td>{scenario.title || "Untitled scenario"}</td>
                  <td>{scenario.horizon}</td>
                  <td>{scenario.assumptions.length}</td>
                  <td>{summary.supports}</td>
                  <td>{summary.challenges}</td>
                  <td>{summary.context}</td>
                  <td>{summary.past} / {summary.current} / {summary.future}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="scenario-footer">No scenario is ranked, weighted or forecast. This workspace does not contact Pi Horizon, create contracts, run agents, or process Pi/PFO/PFOs payments.</p>
      </section>
    </main>
  );
}
