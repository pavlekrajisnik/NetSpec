import type { ProductSpecValue } from "@/types/catalog";

/**
 * Vrijednost atributa kao tekst za prikaz.
 * U bazi je popunjena samo kolona koja odgovara tipu, pa se bira po tipu.
 */
export function formatSpecValue(value: ProductSpecValue): string {
  if (value.dataType === "NUMBER") {
    if (value.valueNumber === null) {
      return "—";
    }

    return value.unit === null
      ? String(value.valueNumber)
      : `${value.valueNumber} ${value.unit}`;
  }

  if (value.dataType === "BOOLEAN") {
    if (value.valueBoolean === null) {
      return "—";
    }

    return value.valueBoolean ? "Da" : "Ne";
  }

  return value.valueText ?? "—";
}

/** Grupiše specifikacije po nazivu grupe, za tabelu na stranici proizvoda. */
export function groupSpecs(
  values: ProductSpecValue[],
): [string, ProductSpecValue[]][] {
  const groups = new Map<string, ProductSpecValue[]>();

  for (const value of values) {
    const name = value.groupName ?? "Ostalo";
    const existing = groups.get(name);

    if (existing === undefined) {
      groups.set(name, [value]);
    } else {
      existing.push(value);
    }
  }

  return [...groups];
}
