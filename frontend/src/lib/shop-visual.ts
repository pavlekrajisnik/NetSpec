/** Koji crtež uređaja se prikazuje dok proizvod nema pravu fotografiju. */
export type DeviceKind =
  | "router"
  | "switch"
  | "ap"
  | "sfp"
  | "cable"
  | "antenna"
  | "rack"
  | "firewall";

// Dok proizvod nema pravu fotografiju, prikazuje se crtež uređaja.
// Koji crtež – određuje ikona kategorije, jer u bazi nema polja po proizvodu.
const byCategoryIcon: Record<string, DeviceKind> = {
  router: "router",
  switch: "switch",
  wifi: "ap",
  shield: "firewall",
  card: "sfp",
  module: "sfp",
  fiber: "cable",
  antenna: "antenna",
  cable: "cable",
  panel: "switch",
  rack: "rack",
  power: "switch",
};

/** Crtež za kategoriju; ako ikona nije poznata, uzima se ruter. */
export function deviceKindFor(
  categoryIcon: string | null | undefined,
): DeviceKind {
  if (!categoryIcon) {
    return "router";
  }

  return byCategoryIcon[categoryIcon] ?? "router";
}
