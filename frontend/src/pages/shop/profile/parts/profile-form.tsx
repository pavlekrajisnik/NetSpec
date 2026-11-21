import { ShopButton } from "@/components/shop/ui/button";
import { TextField } from "@/components/shop/ui/text-field";
import { ApiError, apiRequest } from "@/lib/api";
import type { Profile } from "@/types/account";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

// Ista pravila kao na backendu (UpdateProfileRequest.cs)
const namePattern = /^[\p{L} -]{2,50}$/u;
const phonePattern = /^[0-9 +/]{6,20}$/;

const profileSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, "Ime je obavezno")
    .regex(
      namePattern,
      "Ime mora imati 2–50 karaktera (slova, razmak i crtica)",
    ),
  lastName: z
    .string()
    .trim()
    .min(1, "Prezime je obavezno")
    .regex(
      namePattern,
      "Prezime mora imati 2–50 karaktera (slova, razmak i crtica)",
    ),
  phone: z
    .string()
    .trim()
    .refine((value) => value === "" || phonePattern.test(value), {
      message: "Telefon može sadržati cifre, razmak, + i / (6–20 karaktera)",
    }),
  addressStreet: z.string().trim().max(150, "Najviše 150 karaktera"),
  addressCity: z.string().trim().max(100, "Najviše 100 karaktera"),
  addressPostalCode: z.string().trim().max(20, "Najviše 20 karaktera"),
  addressCountry: z.string().trim().max(100, "Najviše 100 karaktera"),
});

type ProfileFormData = z.infer<typeof profileSchema>;

// Polja koja i backend može označiti kao neispravna
const formFields = [
  "firstName",
  "lastName",
  "phone",
  "addressStreet",
  "addressCity",
  "addressPostalCode",
  "addressCountry",
] as const;

type ProfileFormProps = {
  profile: Profile;
  onSaved: (profile: Profile) => void;
};

// Prazno polje šaljemo kao null, jer su ta polja na backendu neobavezna
const orNull = (value: string) => (value === "" ? null : value);

export function ProfileForm({ profile, onSaved }: ProfileFormProps) {
  const [serverError, setServerError] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone ?? "",
      addressStreet: profile.addressStreet ?? "",
      addressCity: profile.addressCity ?? "",
      addressPostalCode: profile.addressPostalCode ?? "",
      addressCountry: profile.addressCountry ?? "",
    },
    mode: "onTouched",
  });

  const handleFormSubmit = async (data: ProfileFormData) => {
    setServerError("");
    setIsSaved(false);

    try {
      const updated = await apiRequest<Profile>("/account/profile", "PUT", {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: orNull(data.phone),
        addressStreet: orNull(data.addressStreet),
        addressCity: orNull(data.addressCity),
        addressPostalCode: orNull(data.addressPostalCode),
        addressCountry: orNull(data.addressCountry),
      });

      onSaved(updated);
      setIsSaved(true);
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setServerError("Server nije dostupan. Pokušajte ponovo.");
        return;
      }

      let shownOnField = false;
      for (const [field, messages] of Object.entries(error.fieldErrors)) {
        if ((formFields as readonly string[]).includes(field)) {
          setError(field as keyof ProfileFormData, { message: messages[0] });
          shownOnField = true;
        }
      }

      if (!shownOnField) {
        setServerError(error.message);
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      className="flex flex-col gap-6 rounded-xl bg-shop-card p-6 lg:p-8"
    >
      <div>
        <h2 className="ns-display ns-h3">Lični podaci</h2>
        <p className="mt-1 text-[15px] leading-6 text-shop-body">
          Adresa koju ovdje sačuvate sama se popuni pri naručivanju.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <TextField
          label="Ime"
          required
          autoComplete="given-name"
          placeholder="Unesite ime"
          error={errors.firstName?.message}
          {...register("firstName")}
        />
        <TextField
          label="Prezime"
          required
          autoComplete="family-name"
          placeholder="Unesite prezime"
          error={errors.lastName?.message}
          {...register("lastName")}
        />
        <TextField
          label="Email"
          type="email"
          value={profile.email}
          disabled
          readOnly
          hint="Email se ne može mijenjati."
        />
        <TextField
          label="Telefon"
          type="tel"
          autoComplete="tel"
          placeholder="065 123 456"
          error={errors.phone?.message}
          {...register("phone")}
        />
      </div>

      <h3 className="text-[15px] font-semibold tracking-[0.02em] text-shop-ink">
        Adresa za dostavu
      </h3>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <TextField
          label="Ulica i broj"
          autoComplete="address-line1"
          placeholder="Kralja Petra 12"
          error={errors.addressStreet?.message}
          {...register("addressStreet")}
        />
        <TextField
          label="Grad"
          autoComplete="address-level2"
          placeholder="Banja Luka"
          error={errors.addressCity?.message}
          {...register("addressCity")}
        />
        <TextField
          label="Poštanski broj"
          autoComplete="postal-code"
          placeholder="78000"
          error={errors.addressPostalCode?.message}
          {...register("addressPostalCode")}
        />
        <TextField
          label="Država"
          autoComplete="country-name"
          placeholder="Bosna i Hercegovina"
          error={errors.addressCountry?.message}
          {...register("addressCountry")}
        />
      </div>

      {serverError && (
        <p role="alert" className="text-sm leading-5 text-persimmon">
          {serverError}
        </p>
      )}

      {isSaved && (
        <p
          role="status"
          className="text-sm leading-5 font-semibold text-biscay-800"
        >
          Podaci su sačuvani.
        </p>
      )}

      <ShopButton type="submit" disabled={isSubmitting} className="self-start">
        {isSubmitting ? "Čuvanje…" : "Sačuvaj promjene"}
      </ShopButton>
    </form>
  );
}
