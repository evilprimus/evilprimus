import type { LogEntry } from '../state/GameEngine';

export function LogPanel({ log }: { log: readonly LogEntry[] }) {
  return (
    <div className="panel log-panel">
      <h3>Журнал</h3>
      <div className="log-list">
        {[...log].reverse().map(entry => (
          <div key={entry.id} className="log-entry">
            <span className="log-hour">[{entry.hour}ч]</span> {entry.text}
          </div>
        ))}
      </div>
    </div>
  );
}
