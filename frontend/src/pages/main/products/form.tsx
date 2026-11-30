import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiRequest, apiUpload } from "@/lib/api";
import { validateImageFile } from "@/lib/images";
import type {
  Category,
  Manufacturer,
  Product,
  ProductImage,
  SpecificationDefinition,
} from "@/types/catalog";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { z } from "zod";
import ImageFields, { type PendingImage } from "./image-fields";
import SpecFields from "./spec-fields";

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Ista pravila kao na backendu (ProductRequest.cs)
const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Naziv mora imati najmanje 3 karaktera")
    .max(150, "Najviše 150 karaktera"),
  slug: z
    .string()
    .trim()
    .max(170, "Najviše 170 karaktera")
    .refine((value) => value === "" || slugPattern.test(value), {
      message: "Slug može sadržati samo mala slova, cifre i crtice",
    }),
  sku: z
    .string()
    .trim()
    .min(1, "SKU je obavezan")
    .max(50, "Najviše 50 karaktera"),
  categoryId: z
    .number({ invalid_type_error: "Izaberite kategoriju" })
    .min(1, "Izaberite kategoriju"),
  manufacturerId: z
    .number({ invalid_type_error: "Izaberite proizvođača" })
    .min(1, "Izaberite proizvođača"),
  shortDescription: z.string().trim().max(300, "Najviše 300 karaktera"),
  description: z.string().trim(),
  price: z
    .number({ invalid_type_error: "Unesite cijenu" })
    .gt(0, "Cijena mora biti veća od nule"),
  status: z.enum(["ACTIVE", "UNAVAILABLE", "ARCHIVED"]),
  isFeatured: z.boolean(),
});

type ProductFormData = z.infer<typeof productSchema>;

const formFields = [
  "name",
  "slug",
  "sku",
  "categoryId",
  "manufacturerId",
  "shortDescription",
  "description",
  "price",
  "status",
] as const;

const selectClasses =
  "h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 focus:border-brand-300 focus:outline-none dark:border-gray-700 dark:text-white/90";

const orNull = (value: string) => (value === "" ? null : value);

export default function ProductFormPage() {
  const { productId } = useParams();
  const isEdit = productId !== undefined;
  const navigate = useNavigate();
  const location = useLocation();

  // Poruka koju smo sami poslali kroz preusmjeravanje (slika nije prošla)
  const carriedError =
    (location.state as { imageError?: string } | null)?.imageError ?? "";

  const [categories, setCategories] = useState<Category[]>([]);
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [definitions, setDefinitions] = useState<SpecificationDefinition[]>([]);

  // Vrijednosti specifikacija se čuvaju odvojeno od forme, po id-u atributa
  const [specValues, setSpecValues] = useState<Record<number, string>>({});
  const [originalCategoryId, setOriginalCategoryId] = useState<number | null>(
    null,
  );

  // Slike: sačuvane dolaze sa servera, izabrane čekaju da se proizvod sačuva
  const [savedImages, setSavedImages] = useState<ProductImage[]>([]);
  const [pendingMain, setPendingMain] = useState<PendingImage | null>(null);
  const [pendingGallery, setPendingGallery] = useState<PendingImage[]>([]);
  const [imageError, setImageError] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      slug: "",
      sku: "",
      categoryId: 0,
      manufacturerId: 0,
      shortDescription: "",
      description: "",
      price: 0,
      status: "ACTIVE",
      isFeatured: false,
    },
    mode: "onTouched",
  });

  // Izabrana kategorija određuje koja se polja specifikacija prikazuju
  const categoryId = useWatch({ control, name: "categoryId" });

  // Prvo učitavanje: šifrarnici i, ako je izmjena, sam proizvod
  useEffect(() => {
    const requests: [
      Promise<Category[]>,
      Promise<Manufacturer[]>,
      Promise<Product | null>,
    ] = [
      apiRequest<Category[]>("/categories"),
      apiRequest<Manufacturer[]>("/manufacturers"),
      isEdit
        ? apiRequest<Product>(`/products/${productId}`)
        : Promise.resolve(null),
    ];

    Promise.all(requests)
      .then(([loadedCategories, loadedManufacturers, product]) => {
        setCategories(loadedCategories);
        setManufacturers(loadedManufacturers);

        if (product === null) {
          return;
        }

        reset({
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          categoryId: product.categoryId,
          manufacturerId: product.manufacturerId,
          shortDescription: product.shortDescription ?? "",
          description: product.description ?? "",
          price: product.price,
          status: product.status,
          isFeatured: product.isFeatured,
        });

        setOriginalCategoryId(product.categoryId);
        setSavedImages(product.images);

        // Postojeće vrijednosti se pretvaraju u tekst, jer forma radi sa tekstom
        const loadedValues: Record<number, string> = {};

        for (const value of product.specValues) {
          if (value.valueNumber !== null) {
            loadedValues[value.definitionId] = String(value.valueNumber);
          } else if (value.valueBoolean !== null) {
            loadedValues[value.definitionId] = value.valueBoolean
              ? "true"
              : "false";
          } else if (value.valueText !== null) {
            loadedValues[value.definitionId] = value.valueText;
          }
        }

        setSpecValues(loadedValues);
      })
      .catch(() =>
        setLoadError("Podatke nije moguće učitati. Pokušajte ponovo."),
      )
      .finally(() => setIsLoading(false));
  }, [isEdit, productId, reset]);

  // Kad se promijeni kategorija, dovuci njene atribute
  useEffect(() => {
    let cancelled = false;

    const loadDefinitions = async () => {
      if (!categoryId) {
        setDefinitions([]);
        return;
      }

      try {
        const loaded = await apiRequest<SpecificationDefinition[]>(
          `/categories/${categoryId}/attributes`,
        );

        if (!cancelled) {
          setDefinitions(loaded);
        }
      } catch {
        if (!cancelled) {
          setDefinitions([]);
        }
      }
    };

    void loadDefinitions();

    return () => {
      cancelled = true;
    };
  }, [categoryId]);

  const handleSpecChange = (definitionId: number, value: string) => {
    setSpecValues((current) => ({ ...current, [definitionId]: value }));
  };

  const handlePickMain = (file: File | null) => {
    setImageError("");

    if (pendingMain !== null) {
      URL.revokeObjectURL(pendingMain.previewUrl);
    }

    if (file === null) {
      setPendingMain(null);
      return;
    }

    const problem = validateImageFile(file);
    if (problem !== null) {
      setPendingMain(null);
      setImageError(problem);
      return;
    }

    setPendingMain({ file, previewUrl: URL.createObjectURL(file) });
  };

  const handleAddGallery = (files: File[]) => {
    setImageError("");

    const accepted: PendingImage[] = [];

    for (const file of files) {
      const problem = validateImageFile(file);

      if (problem !== null) {
        setImageError(`${file.name}: ${problem}`);
        continue;
      }

      accepted.push({ file, previewUrl: URL.createObjectURL(file) });
    }

    setPendingGallery((current) => [...current, ...accepted]);
  };

  const handleRemovePendingMain = () => {
    if (pendingMain !== null) {
      URL.revokeObjectURL(pendingMain.previewUrl);
    }
    setPendingMain(null);
  };

  const handleRemovePendingGallery = (index: number) => {
    setPendingGallery((current) => {
      URL.revokeObjectURL(current[index].previewUrl);
      return current.filter((_, position) => position !== index);
    });
  };

  /// Sačuvana slika se briše odmah, jer već postoji na serveru.
  const handleDeleteSaved = async (image: ProductImage) => {
    setImageError("");

    try {
      await apiRequest(`/products/${productId}/images/${image.id}`, "DELETE");
      setSavedImages((current) =>
        current.filter((item) => item.id !== image.id),
      );
    } catch {
      setImageError("Sliku nije moguće obrisati. Pokušajte ponovo.");
    }
  };

  /// Šalje izabrane slike tek kad proizvod ima id. Vraća tekst greške ili null.
  const uploadPendingImages = async (id: number): Promise<string | null> => {
    try {
      if (pendingMain !== null) {
        const payload = new FormData();
        payload.append("file", pendingMain.file);
        await apiUpload<ProductImage>(`/products/${id}/images/main`, payload);
      }

      for (const item of pendingGallery) {
        const payload = new FormData();
        payload.append("file", item.file);
        await apiUpload<ProductImage>(`/products/${id}/images/gallery`, payload);
      }

      return null;
    } catch (error) {
      return error instanceof ApiError
        ? error.message
        : "Slanje slike nije uspjelo.";
    }
  };

  const handleFormSubmit = async (data: ProductFormData) => {
    setServerError("");

    // Tekst iz polja se pretvara u tip koji backend očekuje
    const specPayload = definitions
      .map((definition) => {
        const raw = (specValues[definition.id] ?? "").trim();

        if (raw === "") {
          return null;
        }

        if (definition.dataType === "NUMBER") {
          return { definitionId: definition.id, valueNumber: Number(raw) };
        }

        if (definition.dataType === "BOOLEAN") {
          return { definitionId: definition.id, valueBoolean: raw === "true" };
        }

        return { definitionId: definition.id, valueText: raw };
      })
      .filter((value) => value !== null);

    const body = {
      categoryId: data.categoryId,
      manufacturerId: data.manufacturerId,
      name: data.name,
      slug: orNull(data.slug),
      sku: data.sku,
      shortDescription: orNull(data.shortDescription),
      description: orNull(data.description),
      price: data.price,
      status: data.status,
      isFeatured: data.isFeatured,
      specValues: specPayload,
    };

    try {
      // Proizvod prvo; slike se šalju posebno jer fajl ne ide u JSON
      const saved = isEdit
        ? await apiRequest<Product>(`/products/${productId}`, "PUT", body)
        : await apiRequest<Product>("/products", "POST", body);

      const imageProblem = await uploadPendingImages(saved.id);

      if (imageProblem !== null) {
        // Proizvod jeste sačuvan, pa vodimo na njegovu izmjenu, uz poruku;
        // tako se ponovnim čuvanjem ne napravi duplikat.
        navigate(`/admin/products/${saved.id}`, {
          replace: true,
          state: { imageError: imageProblem },
        });
        return;
      }

      navigate("/admin/products");
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setServerError("Server nije dostupan. Pokušajte ponovo.");
        return;
      }

      let shownOnField = false;
      for (const [field, messages] of Object.entries(error.fieldErrors)) {
        if ((formFields as readonly string[]).includes(field)) {
          setError(field as keyof ProductFormData, { message: messages[0] });
          shownOnField = true;
        }
      }

      if (!shownOnField) {
        setServerError(error.message);
      }
    }
  };

  const categoryChanged =
    originalCategoryId !== null && originalCategoryId !== categoryId;

  return (
    <div>
      <PageMeta
        title={
          isEdit ? "Izmjena proizvoda | NetSpec" : "Novi proizvod | NetSpec"
        }
        description="Unos proizvoda u katalog"
      />
      <PageBreadcrumb
        pageTitle={isEdit ? "Izmjena proizvoda" : "Novi proizvod"}
      />

      {isLoading && (
        <div className="flex min-h-60 items-center justify-center">
          <Spinner className="size-8" />
        </div>
      )}

      {!isLoading && loadError && (
        <p className="text-sm text-red-500" role="alert">
          {loadError}
        </p>
      )}

      {!isLoading && !loadError && (
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="space-y-6"
          noValidate
        >
          {/* Osnovni podaci */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
            <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">
              Osnovni podaci
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.name)}>
                <FieldLabel className="mb-1.5 block">
                  Naziv <span className="text-red-500">*</span>
                </FieldLabel>
                <Input
                  {...register("name")}
                  type="text"
                  placeholder="Switch SW24"
                />
                <FieldError errors={[errors.name]} />
              </Field>

              <Field data-invalid={Boolean(errors.sku)}>
                <FieldLabel className="mb-1.5 block">
                  SKU <span className="text-red-500">*</span>
                </FieldLabel>
                <Input
                  {...register("sku")}
                  type="text"
                  placeholder="SW-24-POE"
                />
                <FieldError errors={[errors.sku]} />
              </Field>

              <Field data-invalid={Boolean(errors.categoryId)}>
                <FieldLabel className="mb-1.5 block">
                  Kategorija <span className="text-red-500">*</span>
                </FieldLabel>
                <select
                  {...register("categoryId", { valueAsNumber: true })}
                  className={selectClasses}
                >
                  <option value={0}>Izaberite kategoriju</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <FieldError errors={[errors.categoryId]} />
              </Field>

              <Field data-invalid={Boolean(errors.manufacturerId)}>
                <FieldLabel className="mb-1.5 block">
                  Proizvođač <span className="text-red-500">*</span>
                </FieldLabel>
                <select
                  {...register("manufacturerId", { valueAsNumber: true })}
                  className={selectClasses}
                >
                  <option value={0}>Izaberite proizvođača</option>
                  {manufacturers.map((manufacturer) => (
                    <option key={manufacturer.id} value={manufacturer.id}>
                      {manufacturer.name}
                    </option>
                  ))}
                </select>
                <FieldError errors={[errors.manufacturerId]} />
              </Field>

              <Field data-invalid={Boolean(errors.slug)}>
                <FieldLabel className="mb-1.5 block">Slug</FieldLabel>
                <Input
                  {...register("slug")}
                  type="text"
                  placeholder="switch-sw24"
                />
                <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                  Ostavite prazno da se napravi od naziva.
                </p>
                <FieldError errors={[errors.slug]} />
              </Field>

              <Field data-invalid={Boolean(errors.price)}>
                <FieldLabel className="mb-1.5 block">
                  Cijena (€) <span className="text-red-500">*</span>
                </FieldLabel>
                <Input
                  {...register("price", { valueAsNumber: true })}
                  type="number"
                  step="0.01"
                  min={0}
                />
                <FieldError errors={[errors.price]} />
              </Field>
            </div>

            <div className="mt-5 space-y-5">
              <Field data-invalid={Boolean(errors.shortDescription)}>
                <FieldLabel className="mb-1.5 block">Kratak opis</FieldLabel>
                <Textarea {...register("shortDescription")} rows={2} />
                <FieldError errors={[errors.shortDescription]} />
              </Field>

              <Field data-invalid={Boolean(errors.description)}>
                <FieldLabel className="mb-1.5 block">Detaljan opis</FieldLabel>
                <Textarea {...register("description")} rows={6} />
                <FieldError errors={[errors.description]} />
              </Field>
            </div>
          </section>

          {/* Status */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
            <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">
              Status
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.status)}>
                <FieldLabel className="mb-1.5 block">
                  Status proizvoda
                </FieldLabel>
                <select {...register("status")} className={selectClasses}>
                  <option value="ACTIVE">Dostupan</option>
                  <option value="UNAVAILABLE">Nedostupan</option>
                  <option value="ARCHIVED">Arhiviran</option>
                </select>
                <FieldError errors={[errors.status]} />
              </Field>

              <label className="flex items-center gap-3 self-end pb-3 text-sm text-gray-700 dark:text-gray-300">
                <input
                  type="checkbox"
                  {...register("isFeatured")}
                  className="size-4"
                />
                Istaknut proizvod
              </label>
            </div>
          </section>

          {/* Tehničke specifikacije */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
            <h3 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
              Tehničke specifikacije
            </h3>
            <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">
              Polja se mijenjaju prema izabranoj kategoriji.
            </p>

            {categoryChanged && (
              <p className="bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-warning-400 mb-5 rounded-lg p-3 text-sm">
                Promijenili ste kategoriju. Čuvanjem se brišu vrijednosti
                atributa koji ne pripadaju novoj kategoriji.
              </p>
            )}

            {categoryId ? (
              <SpecFields
                definitions={definitions}
                values={specValues}
                onChange={handleSpecChange}
              />
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Prvo izaberite kategoriju.
              </p>
            )}
          </section>

          {/* Slike */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
            <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">
              Slike
            </h3>

            <ImageFields
              saved={savedImages}
              pendingMain={pendingMain}
              pendingGallery={pendingGallery}
              onPickMain={handlePickMain}
              onAddGallery={handleAddGallery}
              onRemovePendingMain={handleRemovePendingMain}
              onRemovePendingGallery={handleRemovePendingGallery}
              onDeleteSaved={handleDeleteSaved}
              error={imageError}
            />
          </section>

          {carriedError && (
            <p className="text-warning-600 dark:text-warning-400 text-sm" role="alert">
              Proizvod je sačuvan, ali slika nije poslana: {carriedError}
            </p>
          )}

          {serverError && (
            <p className="text-sm text-red-500" role="alert">
              {serverError}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              render={<Link to="/admin/products" />}
            >
              Odustani
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Čuvanje..." : "Sačuvaj proizvod"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
