/** Always signed, the way players read it: +3, -1, +0. */
export function formatModifier(modifier: number): string {
  return modifier >= 0 ? `+${modifier}` : `${modifier}`
}
