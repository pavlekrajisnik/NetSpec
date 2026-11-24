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
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiRequest } from "@/lib/api";
import type { Manufacturer } from "@/types/catalog";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

// Ista pravila kao na backendu (ManufacturerRequest.cs)
const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const manufacturerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Naziv je obavezan")
    .max(100, "Naziv može imati najviše 100 karaktera"),
  slug: z
    .string()
    .trim()
    .max(120, "Slug može imati najviše 120 karaktera")
    .refine((value) => value === "" || slugPattern.test(value), {
      message: "Slug može sadržati samo mala slova, cifre i crtice",
    }),
  logoPath: z.string().trim().max(255, "Najviše 255 karaktera"),
  website: z
    .string()
    .trim()
    .max(255, "Najviše 255 karaktera")
    .refine((value) => value === "" || /^https?:\/\/.+/.test(value), {
      message: "Adresa mora počinjati sa http:// ili https://",
    }),
  description: z.string().trim(),
});

type ManufacturerFormData = z.infer<typeof manufacturerSchema>;

const formFields = [
  "name",
  "slug",
  "logoPath",
  "website",
  "description",
] as const;

type ManufacturerDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** null = novi proizvođač, inače izmjena postojećeg. */
  manufacturer: Manufacturer | null;
  onSaved: (manufacturer: Manufacturer) => void;
};

const orNull = (value: string) => (value === "" ? null : value);

export default function ManufacturerDialog({
  isOpen,
  onOpenChange,
  manufacturer,
  onSaved,
}: ManufacturerDialogProps) {
  const [serverError, setServerError] = useState("");
  const isEdit = manufacturer !== null;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ManufacturerFormData>({
    resolver: zodResolver(manufacturerSchema),
    values: {
      name: manufacturer?.name ?? "",
      slug: manufacturer?.slug ?? "",
      logoPath: manufacturer?.logoPath ?? "",
      website: manufacturer?.website ?? "",
      description: manufacturer?.description ?? "",
    },
    mode: "onTouched",
  });

  const handleFormSubmit = async (data: ManufacturerFormData) => {
    setServerError("");

    const body = {
      name: data.name,
      slug: orNull(data.slug),
      logoPath: orNull(data.logoPath),
      website: orNull(data.website),
      description: orNull(data.description),
    };

    try {
      const saved = isEdit
        ? await apiRequest<Manufacturer>(
            `/manufacturers/${manufacturer.id}`,
            "PUT",
            body,
          )
        : await apiRequest<Manufacturer>("/manufacturers", "POST", body);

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
          setError(field as keyof ManufacturerFormData, {
            message: messages[0],
          });
          shownOnField = true;
        }
      }

      if (shownOnField) {
        return;
      }

      if (error.status === 409) {
        setError("name", { message: error.message });
      } else {
        setServerError(error.message);
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader className="gap-1">
          <DialogTitle className="text-xl font-semibold text-gray-800 dark:text-white/90">
            {isEdit ? "Izmjena proizvođača" : "Novi proizvođač"}
          </DialogTitle>
          <DialogDescription>
            Slug se pravi automatski od naziva ako ga ostavite praznim.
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
                placeholder="npr. MikroTik"
              />
              <FieldError errors={[errors.name]} />
            </Field>

            <Field data-invalid={Boolean(errors.slug)}>
              <FieldLabel className="mb-1.5 block">Slug</FieldLabel>
              <Input {...register("slug")} type="text" placeholder="mikrotik" />
              <FieldError errors={[errors.slug]} />
            </Field>
          </div>

          <Field data-invalid={Boolean(errors.website)}>
            <FieldLabel className="mb-1.5 block">Web sajt</FieldLabel>
            <Input
              {...register("website")}
              type="url"
              placeholder="https://mikrotik.com"
            />
            <FieldError errors={[errors.website]} />
          </Field>

          <Field data-invalid={Boolean(errors.logoPath)}>
            <FieldLabel className="mb-1.5 block">
              Putanja do logotipa
            </FieldLabel>
            <Input
              {...register("logoPath")}
              type="text"
              placeholder="/images/brands/mikrotik.svg"
            />
            <FieldError errors={[errors.logoPath]} />
          </Field>

          <Field data-invalid={Boolean(errors.description)}>
            <FieldLabel className="mb-1.5 block">Opis</FieldLabel>
            <Textarea
              {...register("description")}
              rows={3}
              placeholder="Kratak opis proizvođača"
            />
            <FieldError errors={[errors.description]} />
          </Field>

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
