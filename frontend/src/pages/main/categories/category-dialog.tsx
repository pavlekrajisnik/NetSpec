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
import type { Category } from "@/types/catalog";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

// Ista pravila kao na backendu (CategoryRequest.cs)
const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const categorySchema = z.object({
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
  description: z.string().trim(),
  icon: z.string().trim().max(50, "Ikona može imati najviše 50 karaktera"),
  sortOrder: z
    .number({ invalid_type_error: "Unesite broj" })
    .int("Unesite cijeli broj")
    .min(0, "Najmanje 0")
    .max(999, "Najviše 999"),
});

type CategoryFormData = z.infer<typeof categorySchema>;

const formFields = [
  "name",
  "slug",
  "description",
  "icon",
  "sortOrder",
] as const;

type CategoryDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** null = nova kategorija, inače izmjena postojeće. */
  category: Category | null;
  onSaved: (category: Category) => void;
};

const orNull = (value: string) => (value === "" ? null : value);

export default function CategoryDialog({
  isOpen,
  onOpenChange,
  category,
  onSaved,
}: CategoryDialogProps) {
  const [serverError, setServerError] = useState("");
  const isEdit = category !== null;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    // "values" (a ne defaultValues) jer se isti prozor koristi za više kategorija:
    // kad se promijeni "category", polja se sama popune novim vrijednostima.
    values: {
      name: category?.name ?? "",
      slug: category?.slug ?? "",
      description: category?.description ?? "",
      icon: category?.icon ?? "",
      sortOrder: category?.sortOrder ?? 0,
    },
    mode: "onTouched",
  });

  const handleFormSubmit = async (data: CategoryFormData) => {
    setServerError("");

    const body = {
      name: data.name,
      slug: orNull(data.slug),
      description: orNull(data.description),
      icon: orNull(data.icon),
      sortOrder: data.sortOrder,
    };

    try {
      const saved = isEdit
        ? await apiRequest<Category>(`/categories/${category.id}`, "PUT", body)
        : await apiRequest<Category>("/categories", "POST", body);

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
          setError(field as keyof CategoryFormData, { message: messages[0] });
          shownOnField = true;
        }
      }

      if (shownOnField) {
        return;
      }

      // 409 = naziv ili slug već postoji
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
            {isEdit ? "Izmjena kategorije" : "Nova kategorija"}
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
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel className="mb-1.5 block">
              Naziv <span className="text-red-500">*</span>
            </FieldLabel>
            <Input
              {...register("name")}
              type="text"
              placeholder="npr. Ruteri"
            />
            <FieldError errors={[errors.name]} />
          </Field>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.slug)}>
              <FieldLabel className="mb-1.5 block">Slug</FieldLabel>
              <Input {...register("slug")} type="text" placeholder="ruteri" />
              <FieldError errors={[errors.slug]} />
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

          <Field data-invalid={Boolean(errors.icon)}>
            <FieldLabel className="mb-1.5 block">Ikona</FieldLabel>
            <Input
              {...register("icon")}
              type="text"
              placeholder="npr. router"
            />
            <FieldError errors={[errors.icon]} />
          </Field>

          <Field data-invalid={Boolean(errors.description)}>
            <FieldLabel className="mb-1.5 block">Opis</FieldLabel>
            <Textarea
              {...register("description")}
              rows={3}
              placeholder="Kratak opis kategorije"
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
