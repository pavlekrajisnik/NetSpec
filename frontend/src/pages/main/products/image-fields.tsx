import { ALLOWED_TYPES_TEXT } from "@/lib/images";
import type { ProductImage } from "@/types/catalog";
import { TrashBinIcon, XIcon } from "@/icons";

/// Slika koju je korisnik izabrao, ali još nije poslana serveru.
export interface PendingImage {
  file: File;
  previewUrl: string;
}

interface ImageFieldsProps {
  /// Slike koje već postoje u bazi (samo kod izmjene).
  saved: ProductImage[];
  pendingMain: PendingImage | null;
  pendingGallery: PendingImage[];
  onPickMain: (file: File | null) => void;
  onAddGallery: (files: File[]) => void;
  onRemovePendingMain: () => void;
  onRemovePendingGallery: (index: number) => void;
  onDeleteSaved: (image: ProductImage) => void;
  error: string;
}

const fileInputClasses =
  "block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-500 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-white hover:file:bg-brand-600 dark:text-gray-400";

const thumbClasses =
  "size-full object-cover transition group-hover:opacity-60";

const frameClasses =
  "group relative size-28 overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-white/5";

const removeButtonClasses =
  "absolute right-1 top-1 rounded-full bg-white/90 p-1.5 text-red-500 opacity-0 shadow transition group-hover:opacity-100 dark:bg-gray-900/90";

export default function ImageFields({
  saved,
  pendingMain,
  pendingGallery,
  onPickMain,
  onAddGallery,
  onRemovePendingMain,
  onRemovePendingGallery,
  onDeleteSaved,
  error,
}: ImageFieldsProps) {
  const savedMain = saved.find((image) => image.isPrimary) ?? null;
  const savedGallery = saved.filter((image) => !image.isPrimary);

  return (
    <div className="space-y-8">
      {error && (
        <p className="text-sm text-red-500" role="alert">
          {error}
        </p>
      )}

      {/* Glavna slika */}
      <div>
        <h4 className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
          Glavna slika
        </h4>
        <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
          Prikazuje se u listi i na kartici proizvoda. {ALLOWED_TYPES_TEXT}, do
          2 MB.
        </p>

        <div className="flex flex-wrap items-start gap-5">
          {pendingMain !== null && (
            <div className={frameClasses}>
              <img
                src={pendingMain.previewUrl}
                alt="Nova glavna slika"
                className={thumbClasses}
              />
              <button
                type="button"
                onClick={onRemovePendingMain}
                className={removeButtonClasses}
                aria-label="Ukloni izabranu sliku"
              >
                <XIcon className="size-4" />
              </button>
              <span className="bg-brand-500 absolute bottom-0 w-full py-0.5 text-center text-[10px] font-medium text-white">
                Nije sačuvana
              </span>
            </div>
          )}

          {pendingMain === null && savedMain !== null && (
            <div className={frameClasses}>
              <img
                src={savedMain.filePath}
                alt={savedMain.altText ?? "Glavna slika"}
                className={thumbClasses}
              />
            </div>
          )}

          {pendingMain === null && savedMain === null && (
            <div
              className={`${frameClasses} flex items-center justify-center text-xs text-gray-400`}
            >
              Nema slike
            </div>
          )}

          <div className="min-w-55 flex-1">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className={fileInputClasses}
              onChange={(event) => {
                onPickMain(event.target.files?.[0] ?? null);
                // Dozvoli ponovni izbor istog fajla (inače se onChange ne okine)
                event.target.value = "";
              }}
            />
            {savedMain !== null && pendingMain === null && (
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Izborom nove slike zamjenjuje se postojeća.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Galerija */}
      <div>
        <h4 className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
          Galerija
        </h4>
        <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
          Dodatne slike na stranici proizvoda. Možete izabrati više odjednom.
        </p>

        {(savedGallery.length > 0 || pendingGallery.length > 0) && (
          <div className="mb-4 flex flex-wrap gap-3">
            {savedGallery.map((image) => (
              <div key={image.id} className={frameClasses}>
                <img
                  src={image.filePath}
                  alt={image.altText ?? "Slika proizvoda"}
                  className={thumbClasses}
                />
                <button
                  type="button"
                  onClick={() => onDeleteSaved(image)}
                  className={removeButtonClasses}
                  aria-label="Obriši sliku"
                >
                  <TrashBinIcon className="size-4" />
                </button>
              </div>
            ))}

            {pendingGallery.map((item, index) => (
              <div key={item.previewUrl} className={frameClasses}>
                <img
                  src={item.previewUrl}
                  alt="Nova slika galerije"
                  className={thumbClasses}
                />
                <button
                  type="button"
                  onClick={() => onRemovePendingGallery(index)}
                  className={removeButtonClasses}
                  aria-label="Ukloni izabranu sliku"
                >
                  <XIcon className="size-4" />
                </button>
                <span className="bg-brand-500 absolute bottom-0 w-full py-0.5 text-center text-[10px] font-medium text-white">
                  Nije sačuvana
                </span>
              </div>
            ))}
          </div>
        )}

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className={fileInputClasses}
          onChange={(event) => {
            onAddGallery(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
