const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export function formatInrAmount(amount: number | null): string {
  if (amount === null || Number.isNaN(amount)) {
    return '₹ --';
  }
  const absFormatted = INR_FORMATTER.format(Math.abs(Math.round(amount)));
  return amount < 0 ? `-₹${absFormatted}` : `₹${absFormatted}`;
}

export function formatInrDelta(delta: number | null): string {
  if (delta === null || Number.isNaN(delta)) {
    return 'Δ ₹ --';
  }
  if (delta === 0) {
    return '₹0 change';
  }
  const absFormatted = INR_FORMATTER.format(Math.abs(Math.round(delta)));
  return delta > 0 ? `+₹${absFormatted}` : `-₹${absFormatted}`;
}

export function clampPercentage(value: number | null): number | null {
  if (value === null || Number.isNaN(value)) {
    return null;
  }
  return Math.max(0, Math.min(100, Math.round(value)));
}
