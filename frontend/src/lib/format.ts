const priceFormatter = new Intl.NumberFormat("de-DE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 1249 → "1.249,00 €" */
export function formatPrice(value: number) {
  return `${priceFormatter.format(value)} €`;
}
