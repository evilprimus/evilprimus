import { useState } from 'react';
import type { GameEngine } from '../state/GameEngine';
import type { Patient } from '../modules/medicalCases';
import { DIFFICULTY, resolveCheck } from '../modules/skillCheck';
import { CASES } from '../data/cases';
import { BRANCH_LABELS, PATH_LABELS, SYMPTOM_LABELS } from '../data/labels';

export function PatientCard({ patient, engine, refresh }: { patient: Patient; engine: GameEngine; refresh: () => void }) {
  const dead = engine.isDead(patient.id);
  const capacity = engine.getCapacity(patient.id);

  return (
    <div className={`patient-card${dead ? ' patient-card--dead' : ''}`}>
      <div className="patient-card__header">
        <strong>{patient.name}</strong> <span className="muted">({patient.role})</span>
        <span className="capacity-badge">Дееспособность: {dead ? '—' : `${capacity}%`}</span>
      </div>
      {dead && <div className="dead-banner">УМЕР</div>}
      {!dead && patient.activeCases.map(active => (
        <ActiveCaseRow key={active.caseId} patient={patient} caseId={active.caseId} engine={engine} refresh={refresh} />
      ))}
    </div>
  );
}

function ActiveCaseRow({ patient, caseId, engine, refresh }: { patient: Patient; caseId: string; engine: GameEngine; refresh: () => void }) {
  const active = patient.activeCases.find(c => c.caseId === caseId)!;
  const realDef = engine.getCaseDefinition(caseId);
  const hiddenLeft = (realDef?.symptoms.length ?? 0) - active.discoveredSymptoms.length;

  const [chosenCaseId, setChosenCaseId] = useState(caseId);
  const chosenCase = CASES.find(c => c.id === chosenCaseId) ?? CASES[0];
  const [pathId, setPathId] = useState(chosenCase.treatmentPaths[0]?.id ?? '');
  const path = chosenCase.treatmentPaths.find(p => p.id === pathId) ?? chosenCase.treatmentPaths[0];

  function handleCaseChange(id: string) {
    setChosenCaseId(id);
    const c = CASES.find(cc => cc.id === id);
    setPathId(c?.treatmentPaths[0]?.id ?? '');
  }

  function handleDiagnostics() {
    const result = resolveCheck(engine.stats.diagnostics, 0, DIFFICULTY.easy);
    if (result.outcome !== 'fail' && result.outcome !== 'critFail') {
      engine.revealHiddenSymptoms(patient.id, caseId);
    }
    refresh();
  }

  function handleTreat() {
    if (!path) return;
    engine.attemptTreatment(patient.id, caseId, chosenCase, path);
    refresh();
  }

  return (
    <div className="active-case">
      <div className="symptoms">
        Симптомы: {active.discoveredSymptoms.map(s => SYMPTOM_LABELS[s] ?? s).join(', ')}
        {hiddenLeft > 0 && (
          <>
            {' '}<button className="link-btn" onClick={handleDiagnostics}>Диагностика (скрыто: {hiddenLeft})</button>
          </>
        )}
      </div>
      <div className="treat-row">
        <label>
          Диагноз:{' '}
          <select value={chosenCaseId} onChange={e => handleCaseChange(e.target.value)}>
            {CASES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label>
          Путь лечения:{' '}
          <select value={pathId} onChange={e => setPathId(e.target.value)}>
            {chosenCase.treatmentPaths.map(p => (
              <option key={p.id} value={p.id}>{PATH_LABELS[p.id] ?? p.id} ({BRANCH_LABELS[p.branch] ?? p.branch})</option>
            ))}
          </select>
        </label>
        <button onClick={handleTreat}>Лечить</button>
      </div>
    </div>
  );
}
