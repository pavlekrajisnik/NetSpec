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
import {
  formatPrice,
  productStatusClasses,
  productStatusLabels,
} from "@/lib/catalog";
import type {
  Category,
  Manufacturer,
  PagedResponse,
  ProductListItem,
  ProductStatus,
} from "@/types/catalog";
import { useEffect, useState } from "react";
import { Link } from "react-router";

const PAGE_SIZE = 20;

const selectClasses =
  "h-11 rounded-lg border border-gray-300 bg-transparent text-sm text-gray-800 focus:border-brand-300 focus:outline-none dark:border-gray-700 dark:text-white/90";

export default function ProductsPage() {
  const [data, setData] = useState<PagedResponse<ProductListItem> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Šifrarnici za padajuće liste filtera
  const [categories, setCategories] = useState<Category[]>([]);
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);

  // Filteri
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [manufacturerId, setManufacturerId] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [deleting, setDeleting] = useState<ProductListItem | null>(null);
  const [isDeletingBusy, setIsDeletingBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Šifrarnici se učitavaju jednom
  useEffect(() => {
    Promise.all([
      apiRequest<Category[]>("/categories"),
      apiRequest<Manufacturer[]>("/manufacturers"),
    ])
      .then(([loadedCategories, loadedManufacturers]) => {
        setCategories(loadedCategories);
        setManufacturers(loadedManufacturers);
      })
      .catch(() => undefined);
  }, []);

  // Lista se učitava ponovo kad god se promijeni neki filter ili strana
  useEffect(() => {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(PAGE_SIZE),
      sort,
    });

    if (search.trim() !== "") params.set("search", search.trim());
    if (categoryId !== "") params.set("categoryId", categoryId);
    if (manufacturerId !== "") params.set("manufacturerId", manufacturerId);
    if (status !== "") params.set("status", status);

    // "cancelled" sprečava da stariji odgovor prepiše noviji,
    // ako korisnik brzo mijenja filtere
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setLoadError("");

      try {
        const result = await apiRequest<PagedResponse<ProductListItem>>(
          `/products?${params.toString()}`,
        );

        if (!cancelled) {
          setData(result);
        }
      } catch {
        if (!cancelled) {
          setLoadError("Proizvode nije moguće učitati. Pokušajte ponovo.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [search, categoryId, manufacturerId, status, sort, page]);

  // Svaka promjena filtera vraća na prvu stranu
  const changeFilter = (apply: () => void) => {
    apply();
    setPage(1);
  };

  const handleStatusChange = async (
    product: ProductListItem,
    nextStatus: ProductStatus,
  ) => {
    try {
      const updated = await apiRequest<ProductListItem>(
        `/products/${product.id}/status`,
        "PATCH",
        { status: nextStatus },
      );

      setData((current) =>
        current === null
          ? current
          : {
              ...current,
              items: current.items.map((item) =>
                item.id === updated.id ? updated : item,
              ),
            },
      );
    } catch {
      setLoadError("Status nije moguće promijeniti. Pokušajte ponovo.");
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;

    setIsDeletingBusy(true);
    setDeleteError("");

    try {
      await apiRequest(`/products/${deleting.id}`, "DELETE");
      setDeleting(null);
      setPage(1);
      // Osvježavanje liste pokreće useEffect, jer mijenjamo stranu
      setData((current) =>
        current === null
          ? current
          : {
              ...current,
              items: current.items.filter((item) => item.id !== deleting.id),
            },
      );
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

  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 0;

  return (
    <div>
      <PageMeta
        title="Proizvodi | NetSpec"
        description="Upravljanje katalogom proizvoda"
      />
      <PageBreadcrumb pageTitle="Proizvodi" />

      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Katalog
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {data ? `Ukupno ${data.totalItems} proizvoda` : "Učitavanje…"}
            </p>
          </div>

          <Button type="button" render={<Link to="/admin/products/new" />}>
            Dodaj proizvod
          </Button>
        </div>

        <div className="mb-5 flex flex-wrap gap-3">
          <Input
            type="search"
            value={search}
            onChange={(event) =>
              changeFilter(() => setSearch(event.target.value))
            }
            placeholder="Pretraga po nazivu ili SKU"
            className="w-60"
          />

          <select
            value={categoryId}
            onChange={(event) =>
              changeFilter(() => setCategoryId(event.target.value))
            }
            className={selectClasses}
          >
            <option value="">Sve kategorije</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={manufacturerId}
            onChange={(event) =>
              changeFilter(() => setManufacturerId(event.target.value))
            }
            className={selectClasses}
          >
            <option value="">Svi proizvođači</option>
            {manufacturers.map((manufacturer) => (
              <option key={manufacturer.id} value={manufacturer.id}>
                {manufacturer.name}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(event) =>
              changeFilter(() => setStatus(event.target.value))
            }
            className={selectClasses}
          >
            <option value="">Svi statusi</option>
            <option value="ACTIVE">Dostupan</option>
            <option value="UNAVAILABLE">Nedostupan</option>
            <option value="ARCHIVED">Arhiviran</option>
          </select>

          <select
            value={sort}
            onChange={(event) =>
              changeFilter(() => setSort(event.target.value))
            }
            className={selectClasses}
          >
            <option value="newest">Najnoviji</option>
            <option value="name">Naziv</option>
            <option value="price-asc">Cijena rastuće</option>
            <option value="price-desc">Cijena opadajuće</option>
          </select>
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

        {!isLoading && !loadError && items.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            Nema proizvoda koji odgovaraju filterima.
          </p>
        )}

        {!isLoading && items.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="border-y border-gray-100 dark:border-gray-800">
                  <TableRow>
                    <TableCell
                      isHeader
                      className="px-4 py-3 text-start text-sm font-medium text-gray-500 dark:text-gray-400"
                    >
                      Proizvod
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-4 py-3 text-start text-sm font-medium text-gray-500 dark:text-gray-400"
                    >
                      Kategorija
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-4 py-3 text-start text-sm font-medium text-gray-500 dark:text-gray-400"
                    >
                      Proizvođač
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-4 py-3 text-end text-sm font-medium text-gray-500 dark:text-gray-400"
                    >
                      Cijena
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-4 py-3 text-start text-sm font-medium text-gray-500 dark:text-gray-400"
                    >
                      Status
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
                  {items.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="size-11 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-white/5">
                            {product.primaryImagePath ? (
                              <img
                                src={product.primaryImagePath}
                                alt={product.name}
                                className="size-full object-cover"
                              />
                            ) : (
                              <span className="flex size-full items-center justify-center text-[10px] text-gray-400">
                                bez
                              </span>
                            )}
                          </div>

                          <div className="min-w-0">
                            <span className="block font-medium text-gray-800 dark:text-white/90">
                              {product.name}
                              {product.isFeatured && (
                                <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                                  Istaknut
                                </span>
                              )}
                            </span>
                            <span className="font-mono mt-0.5 block text-xs text-gray-500 dark:text-gray-400">
                              {product.sku}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                        {product.categoryName}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                        {product.manufacturerName}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-end text-sm font-medium text-gray-800 tabular-nums dark:text-white/90">
                        {formatPrice(product.price)}
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <select
                          value={product.status}
                          onChange={(event) =>
                            handleStatusChange(
                              product,
                              event.target.value as ProductStatus,
                            )
                          }
                          className={`rounded-full border-0 px-3 py-1 text-xs font-medium ${productStatusClasses[product.status]}`}
                          title={productStatusLabels[product.status]}
                        >
                          <option value="ACTIVE">Dostupan</option>
                          <option value="UNAVAILABLE">Nedostupan</option>
                          <option value="ARCHIVED">Arhiviran</option>
                        </select>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            render={
                              <Link to={`/admin/products/${product.id}`} />
                            }
                          >
                            Izmijeni
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setDeleteError("");
                              setDeleting(product);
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

            {totalPages > 1 && (
              <div className="mt-5 flex items-center justify-between gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Prethodna
                </Button>

                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Strana {page} od {totalPages}
                </span>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Sljedeća
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <Dialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="gap-1">
            <DialogTitle className="text-xl font-semibold text-gray-800 dark:text-white/90">
              Brisanje proizvoda
            </DialogTitle>
            <DialogDescription>
              Trajno obrisati „{deleting?.name}“? Preporučeni način uklanjanja
              je status „Arhiviran“, jer proizvod tada ostaje u istoriji
              narudžbi.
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
