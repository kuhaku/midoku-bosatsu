export function formatPostTimestamp(raw: string, mobile: boolean): string {
  if (!raw) return '-';
  if (!mobile) return raw;
  return raw.replace(/^\d{4}\/(\d{2}\/\d{2})\([^)]+\)\s*(\d{2})(?:時|:)(\d{2})(?:分|:)(\d{2})秒?$/u, '$1 $2:$3:$4');
}
