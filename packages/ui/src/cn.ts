/** Joins class names, skipping empty values: cn('a', isOn && 'b'). */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
