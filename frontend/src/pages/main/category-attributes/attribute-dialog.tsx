import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ApiError, apiRequest } from "@/lib/api";
import type { SpecificationDefinition } from "@/types/catalog";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

const codePattern = /^[a-z][a-z0-9_]*$/;

const attributeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Naziv je obavezan")
    .max(100, "Najviše 100 karaktera"),
  code: z
    .string()
    .trim()
    .min(1, "Kod je obavezan")
    .max(50, "Najviše 50 karaktera")
    .regex(
      codePattern,
      "Kod počinje slovom, a sadrži mala slova, cifre i donju crtu",
    ),
  dataType: z.enum(["NUMBER", "TEXT", "BOOLEAN", "ENUM"]),
  unit: z.string().trim().max(20, "Najviše 20 karaktera"),
  // Opcije se unose razdvojene zarezom; u listu ih pretvaramo pri slanju
  options: z.string().trim(),
  groupName: z.string().trim().max(50, "Najviše 50 karaktera"),
  isRequired: z.boolean(),
  isFilterable: z.boolean(),
  isComparable: z.boolean(),
  isKey: z.boolean(),
  sortOrder: z
    .number({ invalid_type_error: "Unesite broj" })
    .int("Unesite cijeli broj")
    .min(0, "Najmanje 0")
    .max(999, "Najviše 999"),
});

type AttributeFormData = z.infer<typeof attributeSchema>;

const formFields = [
  "name",
  "code",
  "dataType",
  "unit",
  "options",
  "groupName",
  "sortOrder",
] as const;

type AttributeDialogProps = {
  categoryId: number;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** null = novi atribut, inače izmjena postojećeg. */
  attribute: SpecificationDefinition | null;
  onSaved: (attribute: SpecificationDefinition) => void;
};

const orNull = (value: string) => (value === "" ? null : value);

const inputClasses =
  "h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 focus:border-brand-300 focus:outline-none dark:border-gray-700 dark:text-white/90";

export default function AttributeDialog({
  categoryId,
  isOpen,
  onOpenChange,
  attribute,
  onSaved,
}: AttributeDialogProps) {
  const [serverError, setServerError] = useState("");
  const isEdit = attribute !== null;

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<AttributeFormData>({
    resolver: zodResolver(attributeSchema),
    values: {
      name: attribute?.name ?? "",
      code: attribute?.code ?? "",
      dataType: attribute?.dataType ?? "NUMBER",
      unit: attribute?.unit ?? "",
      options: attribute?.options.join(", ") ?? "",
      groupName: attribute?.groupName ?? "",
      isRequired: attribute?.isRequired ?? false,
      isFilterable: attribute?.isFilterable ?? false,
      isComparable: attribute?.isComparable ?? true,
      isKey: attribute?.isKey ?? false,
      sortOrder: attribute?.sortOrder ?? 0,
    },
    mode: "onTouched",
  });

  // Prati izabrani tip, da bi se polje sa opcijama pokazalo samo za ENUM
  const dataType = useWatch({ control, name: "dataType" });

  const handleFormSubmit = async (data: AttributeFormData) => {
    setServerError("");

    const body = {
      name: data.name,
      code: data.code,
      dataType: data.dataType,
      unit: orNull(data.unit),
      options: data.options
        .split(",")
        .map((option) => option.trim())
        .filter((option) => option.length > 0),
      groupName: orNull(data.groupName),
      isRequired: data.isRequired,
      isFilterable: data.isFilterable,
      isComparable: data.isComparable,
      isKey: data.isKey,
      sortOrder: data.sortOrder,
    };

    try {
      const saved = isEdit
        ? await apiRequest<SpecificationDefinition>(
            `/categories/${categoryId}/attributes/${attribute.id}`,
            "PUT",
            body,
          )
        : await apiRequest<SpecificationDefinition>(
            `/categories/${categoryId}/attributes`,
            "POST",
            body,
          );

      onSaved(saved);
      onOpenChange(false);
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setServerError("Server nije dostupan. Pokušajte ponovo.");
        return;
      }

      let shownOnField = false;
      for (const [field, messages] of Object.entries(error.fieldErrors)) {
        if ((formFields as readonly string[]).includes(field)) {
          setError(field as keyof AttributeFormData, { message: messages[0] });
          shownOnField = true;
        }
      }

      if (shownOnField) {
        return;
      }

      if (error.status === 409) {
        setError("code", { message: error.message });
      } else {
        setServerError(error.message);
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader className="gap-1">
          <DialogTitle className="text-xl font-semibold text-gray-800 dark:text-white/90">
            {isEdit ? "Izmjena atributa" : "Novi atribut"}
          </DialogTitle>
          <DialogDescription>
            Atribut opisuje jednu tehničku karakteristiku proizvoda u ovoj
            kategoriji.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="mt-2 space-y-5"
          noValidate
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.name)}>
              <FieldLabel className="mb-1.5 block">
                Naziv <span className="text-red-500">*</span>
              </FieldLabel>
              <Input
                {...register("name")}
                type="text"
                placeholder="Broj portova"
              />
              <FieldError errors={[errors.name]} />
            </Field>

            <Field data-invalid={Boolean(errors.code)}>
              <FieldLabel className="mb-1.5 block">
                Kod <span className="text-red-500">*</span>
              </FieldLabel>
              <Input
                {...register("code")}
                type="text"
                placeholder="port_count"
              />
              <FieldError errors={[errors.code]} />
            </Field>

            <Field data-invalid={Boolean(errors.dataType)}>
              <FieldLabel className="mb-1.5 block">
                Tip podatka <span className="text-red-500">*</span>
              </FieldLabel>
              <select {...register("dataType")} className={inputClasses}>
                <option value="NUMBER">Broj (NUMBER)</option>
                <option value="TEXT">Tekst (TEXT)</option>
                <option value="BOOLEAN">Da/Ne (BOOLEAN)</option>
                <option value="ENUM">Izbor iz liste (ENUM)</option>
              </select>
              <FieldError errors={[errors.dataType]} />
            </Field>

            <Field data-invalid={Boolean(errors.unit)}>
              <FieldLabel className="mb-1.5 block">Jedinica</FieldLabel>
              <Input
                {...register("unit")}
                type="text"
                placeholder="W, Mbps, m…"
              />
              <FieldError errors={[errors.unit]} />
            </Field>
          </div>

          {dataType === "ENUM" && (
            <Field data-invalid={Boolean(errors.options)}>
              <FieldLabel className="mb-1.5 block">
                Dozvoljene vrijednosti <span className="text-red-500">*</span>
              </FieldLabel>
              <Input
                {...register("options")}
                type="text"
                placeholder="Unmanaged, Smart, Managed L2"
              />
              <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                Razdvojite zarezom. Potrebne su najmanje dvije vrijednosti.
              </p>
              <FieldError errors={[errors.options]} />
            </Field>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.groupName)}>
              <FieldLabel className="mb-1.5 block">Grupa</FieldLabel>
              <Input
                {...register("groupName")}
                type="text"
                placeholder="Portovi"
              />
              <FieldError errors={[errors.groupName]} />
            </Field>

            <Field data-invalid={Boolean(errors.sortOrder)}>
              <FieldLabel className="mb-1.5 block">
                Redoslijed prikaza
              </FieldLabel>
              <Input
                {...register("sortOrder", { valueAsNumber: true })}
                type="number"
                min={0}
                max={999}
              />
              <FieldError errors={[errors.sortOrder]} />
            </Field>
          </div>

          <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <legend className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              Gdje se atribut pojavljuje
            </legend>

            <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                {...register("isRequired")}
                className="size-4"
              />
              Obavezan pri unosu proizvoda
            </label>

            <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                {...register("isFilterable")}
                className="size-4"
              />
              Filter u katalogu
            </label>

            <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                {...register("isComparable")}
                className="size-4"
              />
              Tabela poređenja
            </label>

            <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                {...register("isKey")}
                className="size-4"
              />
              Čip na kartici (najviše 3)
            </label>
          </fieldset>

          {serverError && (
            <p className="text-sm text-red-500" role="alert">
              {serverError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Odustani
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Čuvanje..." : "Sačuvaj"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
