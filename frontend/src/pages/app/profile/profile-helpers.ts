export function hasNameChanged(current: string, typed: string): boolean {
  return typed.trim() !== current.trim();
}
