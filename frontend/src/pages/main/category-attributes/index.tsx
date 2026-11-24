import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApiError, apiRequest } from "@/lib/api";
import type { Category, SpecificationDefinition } from "@/types/catalog";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import AttributeDialog from "./attribute-dialog";

const dataTypeLabels: Record<string, string> = {
  NUMBER: "Broj",
  TEXT: "Tekst",
  BOOLEAN: "Da/Ne",
  ENUM: "Izbor",
};

/** Mala oznaka (čip) za prekidače O / F / P / K. */
function Flag({
  active,
  label,
  title,
}: {
  active: boolean;
  label: string;
  title: string;
}) {
  return (
    <span
      title={title}
      className={
        active
          ? "inline-flex size-6 items-center justify-center rounded-full bg-brand-50 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
          : "inline-flex size-6 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-400 dark:bg-white/5 dark:text-gray-600"
      }
    >
      {label}
    </span>
  );
}

export default function CategoryAttributesPage() {
  // Broj iz adrese /admin/categories/3/attributes stiže kao tekst
  const { categoryId } = useParams();
  const id = Number(categoryId);

  const [category, setCategory] = useState<Category | null>(null);
  const [attributes, setAttributes] = useState<SpecificationDefinition[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [editing, setEditing] = useState<{
    attribute: SpecificationDefinition | null;
  } | null>(null);

  const [deleting, setDeleting] = useState<SpecificationDefinition | null>(
    null,
  );
  const [isDeletingBusy, setIsDeletingBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    // Dva poziva idu istovremeno: podaci o kategoriji i njeni atributi
    Promise.all([
      apiRequest<Category>(`/categories/${id}`),
      apiRequest<SpecificationDefinition[]>(`/categories/${id}/attributes`),
    ])
      .then(([loadedCategory, loadedAttributes]) => {
        setCategory(loadedCategory);
        setAttributes(loadedAttributes);
      })
      .catch(() =>
        setLoadError(
          "Podatke nije moguće učitati. Provjerite da kategorija postoji.",
        ),
      )
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleSaved = (saved: SpecificationDefinition) => {
    setAttributes((current) => {
      const exists = current.some((item) => item.id === saved.id);
      const next = exists
        ? current.map((item) => (item.id === saved.id ? saved : item))
        : [...current, saved];

      return next.sort(
        (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
      );
    });
  };

  const handleDelete = async () => {
    if (!deleting) {
      return;
    }

    setIsDeletingBusy(true);
    setDeleteError("");

    try {
      await apiRequest(`/categories/${id}/attributes/${deleting.id}`, "DELETE");
      setAttributes((current) =>
        current.filter((item) => item.id !== deleting.id),
      );
      setDeleting(null);
    } catch (error) {
      setDeleteError(
        error instanceof ApiError
          ? error.message
          : "Server nije dostupan. Pokušajte ponovo.",
      );
    } finally {
      setIsDeletingBusy(false);
    }
  };

  return (
    <div>
      <PageMeta
        title="Tehnički atributi | NetSpec"
        description="Atributi kategorije proizvoda"
      />
      <PageBreadcrumb pageTitle="Tehnički atributi" />

      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              {category
                ? `Atributi kategorije: ${category.name}`
                : "Tehnički atributi"}
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Ovi atributi određuju polja u formi proizvoda, filtere u katalogu
              i tabelu poređenja.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              render={<Link to="/admin/categories" />}
            >
              Nazad na kategorije
            </Button>
            <Button
              type="button"
              onClick={() => setEditing({ attribute: null })}
              disabled={!category}
            >
              Dodaj atribut
            </Button>
          </div>
        </div>

        {isLoading && (
          <div className="flex min-h-40 items-center justify-center">
            <Spinner className="size-8" />
          </div>
        )}

        {!isLoading && loadError && (
          <p className="text-sm text-red-500" role="alert">
            {loadError}
          </p>
        )}

        {!isLoading && !loadError && attributes.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            Ova kategorija još nema atribute. Dodajte prvi klikom na dugme
            iznad.
          </p>
        )}

        {attributes.length > 0 && (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-y border-gray-100 dark:border-gray-800">
                <TableRow>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-sm font-medium text-gray-500 dark:text-gray-400"
                  >
                    Naziv
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-sm font-medium text-gray-500 dark:text-gray-400"
                  >
                    Kod
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-sm font-medium text-gray-500 dark:text-gray-400"
                  >
                    Tip
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-sm font-medium text-gray-500 dark:text-gray-400"
                  >
                    Grupa
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-sm font-medium text-gray-500 dark:text-gray-400"
                  >
                    O F P K
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-end text-sm font-medium text-gray-500 dark:text-gray-400"
                  >
                    Akcije
                  </TableCell>
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                {attributes.map((attribute) => (
                  <TableRow key={attribute.id}>
                    <TableCell className="px-4 py-3">
                      <span className="block font-medium text-gray-800 dark:text-white/90">
                        {attribute.name}
                        {attribute.unit && (
                          <span className="ml-1 text-sm font-normal text-gray-500 dark:text-gray-400">
                            ({attribute.unit})
                          </span>
                        )}
                      </span>
                      {attribute.options.length > 0 && (
                        <span className="mt-0.5 block text-sm text-gray-500 dark:text-gray-400">
                          {attribute.options.join(" · ")}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="font-mono px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                      {attribute.code}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                      {dataTypeLabels[attribute.dataType] ?? attribute.dataType}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                      {attribute.groupName ?? "—"}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <Flag
                          active={attribute.isRequired}
                          label="O"
                          title="Obavezan"
                        />
                        <Flag
                          active={attribute.isFilterable}
                          label="F"
                          title="Filter u katalogu"
                        />
                        <Flag
                          active={attribute.isComparable}
                          label="P"
                          title="Tabela poređenja"
                        />
                        <Flag
                          active={attribute.isKey}
                          label="K"
                          title="Čip na kartici"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setEditing({ attribute })}
                        >
                          Izmijeni
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setDeleteError("");
                            setDeleting(attribute);
                          }}
                        >
                          Obriši
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {editing && (
        <AttributeDialog
          categoryId={id}
          isOpen
          onOpenChange={(open) => !open && setEditing(null)}
          attribute={editing.attribute}
          onSaved={handleSaved}
        />
      )}

      <Dialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="gap-1">
            <DialogTitle className="text-xl font-semibold text-gray-800 dark:text-white/90">
              Brisanje atributa
            </DialogTitle>
            <DialogDescription>
              Da li ste sigurni da želite obrisati atribut „{deleting?.name}“?
              Ova radnja se ne može poništiti.
            </DialogDescription>
          </DialogHeader>

          {deleteError && (
            <p className="text-sm text-red-500" role="alert">
              {deleteError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleting(null)}
            >
              Odustani
            </Button>
            <Button
              type="button"
              onClick={handleDelete}
              disabled={isDeletingBusy}
            >
              {isDeletingBusy ? "Brisanje..." : "Obriši"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
