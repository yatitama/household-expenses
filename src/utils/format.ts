export function formatYen(amount: number): string {
  return `¥${amount.toLocaleString()}`;
}

export function formatPercent(ratio: number): string {
  return `${Math.round(ratio * 100)}%`;
}
