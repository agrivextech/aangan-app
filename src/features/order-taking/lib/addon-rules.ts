import type { AddonGroup } from '@/features/menu';

/** Picking in a one-choice group swaps the choice; elsewhere it toggles up to the group's limit. */
export function togglePick(picked: string[], group: AddonGroup, addonId: string): string[] {
  const inGroup = new Set(group.addons.map((addon) => addon.id));
  if (picked.includes(addonId)) return picked.filter((id) => id !== addonId);
  if (group.maxSelect === 1) return [...picked.filter((id) => !inGroup.has(id)), addonId];
  const count = picked.filter((id) => inGroup.has(id)).length;
  return count < group.maxSelect ? [...picked, addonId] : picked;
}

export function pickedIn(picked: string[], group: AddonGroup): number {
  return group.addons.filter((addon) => picked.includes(addon.id)).length;
}

/** Groups that still need more picks before the item can go on the order. */
export function unmetGroups(picked: string[], groups: AddonGroup[]): AddonGroup[] {
  return groups.filter((group) => pickedIn(picked, group) < group.minSelect);
}
