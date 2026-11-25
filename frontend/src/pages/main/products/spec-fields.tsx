import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { SpecificationDefinition } from "@/types/catalog";

const selectClasses =
  "h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 focus:border-brand-300 focus:outline-none dark:border-gray-700 dark:text-white/90";

type SpecFieldsProps = {
  definitions: SpecificationDefinition[];
  /** Unesene vrijednosti, po id-u atributa; sve se čuva kao tekst. */
  values: Record<number, string>;
  onChange: (definitionId: number, value: string) => void;
};

/**
 * Polja specifikacija se ne pišu u kodu, nego nastaju iz definicija atributa
 * izabrane kategorije. Kontrola zavisi od tipa atributa.
 */
export default function SpecFields({
  definitions,
  values,
  onChange,
}: SpecFieldsProps) {
  if (definitions.length === 0) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Izabrana kategorija nema definisane tehničke atribute.
      </p>
    );
  }

  // Atributi se prikazuju grupisani, npr. "Portovi", "Napajanje"
  const groups = new Map<string, SpecificationDefinition[]>();

  for (const definition of definitions) {
    const key = definition.groupName ?? "Ostalo";
    const list = groups.get(key) ?? [];
    list.push(definition);
    groups.set(key, list);
  }

  return (
    <div className="space-y-6">
      {[...groups.entries()].map(([groupName, groupDefinitions]) => (
        <div key={groupName}>
          <h4 className="mb-3 text-sm font-semibold text-gray-800 dark:text-white/90">
            {groupName}
          </h4>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {groupDefinitions.map((definition) => {
              const value = values[definition.id] ?? "";

              return (
                <Field key={definition.id}>
                  <FieldLabel className="mb-1.5 block">
                    {definition.name}
                    {definition.unit && (
                      <span className="text-gray-500 dark:text-gray-400">
                        {" "}
                        ({definition.unit})
                      </span>
                    )}
                    {definition.isRequired && (
                      <span className="text-red-500"> *</span>
                    )}
                  </FieldLabel>

                  {definition.dataType === "NUMBER" && (
                    <Input
                      type="number"
                      step="any"
                      value={value}
                      onChange={(event) =>
                        onChange(definition.id, event.target.value)
                      }
                    />
                  )}

                  {definition.dataType === "TEXT" && (
                    <Input
                      type="text"
                      value={value}
                      onChange={(event) =>
                        onChange(definition.id, event.target.value)
                      }
                    />
                  )}

                  {definition.dataType === "BOOLEAN" && (
                    <select
                      value={value}
                      onChange={(event) =>
                        onChange(definition.id, event.target.value)
                      }
                      className={selectClasses}
                    >
                      <option value="">—</option>
                      <option value="true">Da</option>
                      <option value="false">Ne</option>
                    </select>
                  )}

                  {definition.dataType === "ENUM" && (
                    <select
                      value={value}
                      onChange={(event) =>
                        onChange(definition.id, event.target.value)
                      }
                      className={selectClasses}
                    >
                      <option value="">—</option>
                      {definition.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
