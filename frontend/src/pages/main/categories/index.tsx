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
import type { Category } from "@/types/catalog";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import CategoryDialog from "./category-dialog";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // null = prozor zatvoren; { category: null } = nova; { category: {...} } = izmjena
  const [editing, setEditing] = useState<{ category: Category | null } | null>(
    null,
  );

  const [deleting, setDeleting] = useState<Category | null>(null);
  const [isDeletingBusy, setIsDeletingBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    apiRequest<Category[]>("/categories")
      .then((data) => setCategories(data))
      .catch(() =>
        setLoadError("Kategorije nije moguće učitati. Pokušajte ponovo."),
      )
      .finally(() => setIsLoading(false));
  }, []);

  // Poslije čuvanja: zamijeni postojeću ili dodaj novu, pa poredaj kao backend
  const handleSaved = (saved: Category) => {
    setCategories((current) => {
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
      await apiRequest(`/categories/${deleting.id}`, "DELETE");
      setCategories((current) =>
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
        title="Kategorije | NetSpec"
        description="Upravljanje kategorijama proizvoda"
      />
      <PageBreadcrumb pageTitle="Kategorije" />

      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Kategorije proizvoda
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Svaki proizvod pripada tačno jednoj kategoriji.
            </p>
          </div>

          <Button type="button" onClick={() => setEditing({ category: null })}>
            Dodaj kategoriju
          </Button>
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

        {!isLoading && !loadError && categories.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            Još nema kategorija. Dodajte prvu klikom na dugme iznad.
          </p>
        )}

        {categories.length > 0 && (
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
                    Slug
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-sm font-medium text-gray-500 dark:text-gray-400"
                  >
                    Redoslijed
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
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell className="px-4 py-3">
                      <span className="block font-medium text-gray-800 dark:text-white/90">
                        {category.name}
                      </span>
                      {category.description && (
                        <span className="mt-0.5 block text-sm text-gray-500 dark:text-gray-400">
                          {category.description}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                      {category.slug}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-500 tabular-nums dark:text-gray-400">
                      {category.sortOrder}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          render={
                            <Link
                              to={`/admin/categories/${category.id}/attributes`}
                            />
                          }
                        >
                          Atributi
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setEditing({ category })}
                        >
                          Izmijeni
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setDeleteError("");
                            setDeleting(category);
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
        <CategoryDialog
          isOpen
          onOpenChange={(open) => !open && setEditing(null)}
          category={editing.category}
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
              Brisanje kategorije
            </DialogTitle>
            <DialogDescription>
              Da li ste sigurni da želite obrisati kategoriju „{deleting?.name}
              “? Ova radnja se ne može poništiti.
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
