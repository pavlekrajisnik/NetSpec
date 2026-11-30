// Pravila za slike; ista kao na backendu (ImageStorage.cs).
// Provjeravamo ih i ovdje da korisnik grešku vidi odmah, bez slanja fajla.

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const ALLOWED_TYPES_TEXT = "JPG, PNG ili WebP";

/// Vraća tekst greške, ili null ako je slika u redu.
export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return `Dozvoljene su samo slike u formatu ${ALLOWED_TYPES_TEXT}.`;
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return "Slika je veća od 2 MB.";
  }

  return null;
}
