export function transferCharge(total: number, percent: number) {
  const discount = Math.min(90, Math.max(0, Math.round(Number(percent) || 0)));
  const off = Math.round((total * discount) / 100);
  return { discount, off, total: Math.max(0, total - off) };
}

export function cleanAlias(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, '');
}
