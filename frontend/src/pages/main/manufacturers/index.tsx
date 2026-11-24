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
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApiError, apiRequest } from "@/lib/api";
import type { Manufacturer } from "@/types/catalog";
import { useEffect, useMemo, useState } from "react";
import ManufacturerDialog from "./manufacturer-dialog";

export default function ManufacturersPage() {
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");

  const [editing, setEditing] = useState<{
    manufacturer: Manufacturer | null;
  } | null>(null);

  const [deleting, setDeleting] = useState<Manufacturer | null>(null);
  const [isDeletingBusy, setIsDeletingBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    apiRequest<Manufacturer[]>("/manufacturers")
      .then((data) => setManufacturers(data))
      .catch(() =>
        setLoadError("Proizvođače nije moguće učitati. Pokušajte ponovo."),
      )
      .finally(() => setIsLoading(false));
  }, []);

  // Pretraga po nazivu: filtriramo listu koju već imamo, bez novog poziva serveru
  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (term === "") {
      return manufacturers;
    }

    return manufacturers.filter((item) =>
      item.name.toLowerCase().includes(term),
    );
  }, [manufacturers, search]);

  const handleSaved = (saved: Manufacturer) => {
    setManufacturers((current) => {
      const exists = current.some((item) => item.id === saved.id);
      const next = exists
        ? current.map((item) => (item.id === saved.id ? saved : item))
        : [...current, saved];

      return next.sort((a, b) => a.name.localeCompare(b.name));
    });
  };

  const handleDelete = async () => {
    if (!deleting) {
      return;
    }

    setIsDeletingBusy(true);
    setDeleteError("");

    try {
      await apiRequest(`/manufacturers/${deleting.id}`, "DELETE");
      setManufacturers((current) =>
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
        title="Proizvođači | NetSpec"
        description="Upravljanje proizvođačima opreme"
      />
      <PageBreadcrumb pageTitle="Proizvođači" />

      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Proizvođači opreme
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Svaki proizvod pripada tačno jednom proizvođaču.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Pretraga po nazivu"
              className="w-56"
            />
            <Button
              type="button"
              onClick={() => setEditing({ manufacturer: null })}
            >
              Dodaj proizvođača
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

        {!isLoading && !loadError && manufacturers.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            Još nema proizvođača. Dodajte prvog klikom na dugme iznad.
          </p>
        )}

        {manufacturers.length > 0 && visible.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            Nema proizvođača koji odgovara pretrazi.
          </p>
        )}

        {visible.length > 0 && (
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
                    Web sajt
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
                {visible.map((manufacturer) => (
                  <TableRow key={manufacturer.id}>
                    <TableCell className="px-4 py-3">
                      <span className="block font-medium text-gray-800 dark:text-white/90">
                        {manufacturer.name}
                      </span>
                      {manufacturer.description && (
                        <span className="mt-0.5 block text-sm text-gray-500 dark:text-gray-400">
                          {manufacturer.description}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                      {manufacturer.slug}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm">
                      {manufacturer.website ? (
                        <a
                          href={manufacturer.website}
                          target="_blank"
                          rel="noreferrer"
                          className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                        >
                          {manufacturer.website.replace(/^https?:\/\//, "")}
                        </a>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setEditing({ manufacturer })}
                        >
                          Izmijeni
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setDeleteError("");
                            setDeleting(manufacturer);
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
        <ManufacturerDialog
          isOpen
          onOpenChange={(open) => !open && setEditing(null)}
          manufacturer={editing.manufacturer}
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
              Brisanje proizvođača
            </DialogTitle>
            <DialogDescription>
              Da li ste sigurni da želite obrisati proizvođača „{deleting?.name}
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
