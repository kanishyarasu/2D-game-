/**
 * Exactly 3 playable level definitions for Hillside Paddy Sluices.
 * Gameplay mechanics will consume these structures in a later phase.
 */
export const LEVELS = Object.freeze([
  {
    id: 1,
    name: 'Upper Spring Terraces',
    subtitle: 'Gentle slopes & twin sluice gates',
    terraces: 3,
    sluices: 2,
    parTimeSeconds: 45,
  },
  {
    id: 2,
    name: 'Split Ridge Channels',
    subtitle: 'Branching bamboo flumes',
    terraces: 5,
    sluices: 4,
    parTimeSeconds: 65,
  },
  {
    id: 3,
    name: 'Monsoon Valley Cascade',
    subtitle: 'Steep drops & rapid overflow',
    terraces: 7,
    sluices: 6,
    parTimeSeconds: 90,
  },
]);
