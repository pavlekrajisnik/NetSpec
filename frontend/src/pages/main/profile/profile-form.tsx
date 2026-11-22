import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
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
});

type ProfileFormData = z.infer<typeof profileSchema>;

// Polja koja i backend može označiti kao neispravna
const formFields = ["firstName", "lastName", "phone"] as const;

type ProfileFormProps = {
  profile: Profile;
  onSaved: (profile: Profile) => void;
};

// Prazno polje šaljemo kao null, jer su ta polja na backendu neobavezna
const orNull = (value: string) => (value === "" ? null : value);

export default function ProfileForm({ profile, onSaved }: ProfileFormProps) {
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
        // Adresa se ne uređuje u admin panelu; šaljemo je nepromijenjenu
        // (PUT /account/profile uvijek upisuje sva polja)
        addressStreet: profile.addressStreet,
        addressCity: profile.addressCity,
        addressPostalCode: profile.addressPostalCode,
        addressCountry: profile.addressCountry,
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
    <Card className="border border-gray-200 p-5 sm:p-6 dark:border-gray-700">
      <h2 className="mb-5 text-base font-semibold text-gray-800 sm:text-lg dark:text-white/90">
        Lični podaci
      </h2>

      <form
        onSubmit={handleSubmit(handleFormSubmit)}
        className="space-y-5"
        noValidate
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.firstName)}>
            <FieldLabel className="mb-1.5 block">
              Ime <span className="text-red-500">*</span>
            </FieldLabel>
            <Input
              {...register("firstName")}
              type="text"
              placeholder="Unesite ime"
            />
            <FieldError errors={[errors.firstName]} />
          </Field>

          <Field data-invalid={Boolean(errors.lastName)}>
            <FieldLabel className="mb-1.5 block">
              Prezime <span className="text-red-500">*</span>
            </FieldLabel>
            <Input
              {...register("lastName")}
              type="text"
              placeholder="Unesite prezime"
            />
            <FieldError errors={[errors.lastName]} />
          </Field>

          <Field>
            <FieldLabel className="mb-1.5 block">Email</FieldLabel>
            <Input type="email" value={profile.email} disabled readOnly />
            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
              Email se ne može mijenjati.
            </p>
          </Field>

          <Field data-invalid={Boolean(errors.phone)}>
            <FieldLabel className="mb-1.5 block">Telefon</FieldLabel>
            <Input
              {...register("phone")}
              type="tel"
              placeholder="065 123 456"
            />
            <FieldError errors={[errors.phone]} />
          </Field>
        </div>

        {serverError && (
          <p className="text-sm text-red-500" role="alert">
            {serverError}
          </p>
        )}

        {isSaved && (
          <p
            className="text-sm text-green-600 dark:text-green-400"
            role="status"
          >
            Podaci su sačuvani.
          </p>
        )}

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Čuvanje..." : "Sačuvaj promjene"}
        </Button>
      </form>
    </Card>
  );
}
