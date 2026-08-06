import type { Inventory } from '../modules/medicalCases';

export function createInitialInventory(): Inventory {
  return {
    instruments: [
      { id: 'surgicalKit', name: 'Хирургический набор', available: true },
    ],
    medications: [
      { id: 'ether', name: 'Эфир (наркоз)', quantity: 2 },
      { id: 'bandages', name: 'Бинты', quantity: 3 },
    ],
  };
}
