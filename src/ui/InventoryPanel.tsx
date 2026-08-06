import type { GameEngine } from '../state/GameEngine';
import { ITEM_LABELS } from '../data/labels';

export function InventoryPanel({ engine, refresh }: { engine: GameEngine; refresh: () => void }) {
  const inventory = engine.getInventory();

  return (
    <div className="panel">
      <h3>Инвентарь</h3>
      <div className="inventory-section">
        <h4>Инструменты</h4>
        {inventory.instruments.map(item => (
          <label key={item.id} className="inventory-row">
            <input
              type="checkbox"
              checked={item.available}
              onChange={e => { item.available = e.target.checked; refresh(); }}
            />
            {ITEM_LABELS[item.id] ?? item.name}
          </label>
        ))}
      </div>
      <div className="inventory-section">
        <h4>Медикаменты</h4>
        {inventory.medications.map(item => (
          <div key={item.id} className="inventory-row">
            {ITEM_LABELS[item.id] ?? item.name}: {item.quantity}
          </div>
        ))}
      </div>
    </div>
  );
}
