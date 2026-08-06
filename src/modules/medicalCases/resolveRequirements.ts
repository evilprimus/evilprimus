import type { Inventory, TreatmentPath } from './types';

export function resolveRequirements(
  path: TreatmentPath,
  inventory: Inventory,
): { totalModifier: number; consumedMedication: { itemId: string; quantity: number }[] } {
  let totalModifier = 0;
  const consumed: { itemId: string; quantity: number }[] = [];

  for (const req of path.requirements) {
    const has =
      req.itemType === 'instrument'
        ? inventory.instruments.find(i => i.id === req.itemId)?.available ?? false
        : (inventory.medications.find(i => i.id === req.itemId)?.quantity ?? 0) >= (req.quantity ?? 1);

    if (has) {
      totalModifier += req.modifierIfPresent ?? 0;
      if (req.itemType === 'medication') consumed.push({ itemId: req.itemId, quantity: req.quantity ?? 1 });
    } else {
      totalModifier += req.modifierIfMissing;
    }
  }

  return { totalModifier, consumedMedication: consumed };
}
