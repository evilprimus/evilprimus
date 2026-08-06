import { useState } from 'react';
import { useGameEngine } from './state/useGameEngine';
import { PatientCard } from './ui/PatientCard';
import { InventoryPanel } from './ui/InventoryPanel';
import { LogPanel } from './ui/LogPanel';
import './App.css';

function App() {
  const { engine, refresh } = useGameEngine();
  const [hoursInput, setHoursInput] = useState(1);

  function advance(hours: number) {
    engine.advanceTime(hours);
    refresh();
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Судовой врач</h1>
        <div className="hour-display">Игровое время: {engine.currentHour}ч</div>
      </header>

      <div className="time-controls panel">
        <button onClick={() => advance(1)}>+1ч</button>
        <button onClick={() => advance(3)}>+3ч</button>
        <button onClick={() => advance(24)}>+24ч</button>
        <input
          type="number"
          min={1}
          value={hoursInput}
          onChange={e => setHoursInput(Math.max(1, Number(e.target.value) || 1))}
        />
        <button onClick={() => advance(hoursInput)}>Проматать</button>
      </div>

      <div className="main-grid">
        <div className="patients-column">
          {engine.getPatients().map(patient => (
            <PatientCard key={patient.id} patient={patient} engine={engine} refresh={refresh} />
          ))}
        </div>
        <div className="side-column">
          <InventoryPanel engine={engine} refresh={refresh} />
          <LogPanel log={engine.getLog()} />
        </div>
      </div>
    </div>
  );
}

export default App;
