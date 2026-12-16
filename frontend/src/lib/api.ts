// API klijent: jedno mjesto preko kojeg frontend razgovara sa backendom.

const TOKEN_KEY = "netspec_token";

// Čuvanje tokena ("narukvice") u localStorage pregledača
export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// Greška koju vraća API (npr. 400, 401, 409), sa porukom za korisnika
export class ApiError extends Error {
  status: number;
  // Greške validacije po poljima (iz [ApiController] → 400), npr. { firstName: ["..."] }
  fieldErrors: Record<string, string[]>;

  constructor(
    status: number,
    message: string,
    fieldErrors: Record<string, string[]> = {},
  ) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export async function apiRequest<T>(
  path: string,
  method: HttpMethod = "GET",
  body?: unknown,
  extraHeaders?: Record<string, string>,
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...extraHeaders,
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  // Ako je korisnik prijavljen, uz svaki zahtjev pokaži narukvicu
  const token = tokenStorage.get();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  return readResponse<T>(response);
}

// Slanje fajla. Fajl nije tekst, pa ovdje ne ide JSON nego FormData.
export async function apiUpload<T>(
  path: string,
  formData: FormData,
): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };

  const token = tokenStorage.get();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Content-Type se namjerno ne postavlja: pregledač ga sam doda, zajedno sa
  // graničnom oznakom koja u tijelu zahtjeva razdvaja fajl od ostalih polja.
  const response = await fetch(`/api${path}`, {
    method: "POST",
    headers,
    body: formData,
  });

  return readResponse<T>(response);
}

// Čitanje odgovora je isto za JSON i za upload, pa stoji na jednom mjestu
async function readResponse<T>(response: Response): Promise<T> {
  // 204 No Content: uspjeh bez tijela odgovora
  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.message ?? data?.title ?? "Došlo je do greške. Pokušajte ponovo.",
      normalizeFieldErrors(data?.errors),
    );
  }

  return data as T;
}

// Backend ključeve polja može vratiti kao "FirstName"; u formama koristimo "firstName"
function normalizeFieldErrors(errors: unknown): Record<string, string[]> {
  if (!errors || typeof errors !== "object") {
    return {};
  }

  const result: Record<string, string[]> = {};
  for (const [key, messages] of Object.entries(
    errors as Record<string, string[]>,
  )) {
    const field = key.charAt(0).toLowerCase() + key.slice(1);
    result[field] = messages;
  }
  return result;
}
