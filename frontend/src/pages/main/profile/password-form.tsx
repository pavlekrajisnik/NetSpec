import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ApiError, apiRequest } from "@/lib/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

// Ista pravila kao na backendu (ChangePasswordRequest.cs)
const passwordPattern = /^(?=.*\p{L})(?=.*\d).{8,}$/u;

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Trenutna lozinka je obavezna"),
    newPassword: z
      .string()
      .min(1, "Nova lozinka je obavezna")
      .regex(
        passwordPattern,
        "Lozinka mora imati najmanje 8 karaktera, bar jedno slovo i jednu cifru",
      ),
    confirmNewPassword: z.string().min(1, "Potvrdite novu lozinku"),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Lozinke se ne poklapaju",
    path: ["confirmNewPassword"],
  });

type PasswordFormData = z.infer<typeof passwordSchema>;

export default function PasswordForm() {
  const [serverError, setServerError] = useState("");
  const [isChanged, setIsChanged] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
    mode: "onTouched",
  });

  const handleFormSubmit = async (data: PasswordFormData) => {
    setServerError("");
    setIsChanged(false);

    try {
      // Odgovor je 204 (bez sadržaja), pa nema šta da se čita
      await apiRequest("/account/password", "PUT", data);

      reset();
      setIsChanged(true);
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setServerError("Server nije dostupan. Pokušajte ponovo.");
        return;
      }

      // 400 bez grešaka po poljima = trenutna lozinka nije ispravna
      if (error.status === 400 && Object.keys(error.fieldErrors).length === 0) {
        setError("currentPassword", { message: error.message });
      } else {
        setServerError(error.message);
      }
    }
  };

  return (
    <Card className="border border-gray-200 p-5 sm:p-6 dark:border-gray-700">
      <h2 className="mb-5 text-base font-semibold text-gray-800 sm:text-lg dark:text-white/90">
        Promjena lozinke
      </h2>

      <form
        onSubmit={handleSubmit(handleFormSubmit)}
        className="space-y-5"
        noValidate
      >
        <Field data-invalid={Boolean(errors.currentPassword)}>
          <FieldLabel className="mb-1.5 block">
            Trenutna lozinka <span className="text-red-500">*</span>
          </FieldLabel>
          <Input
            {...register("currentPassword")}
            type="password"
            autoComplete="current-password"
          />
          <FieldError errors={[errors.currentPassword]} />
        </Field>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.newPassword)}>
            <FieldLabel className="mb-1.5 block">
              Nova lozinka <span className="text-red-500">*</span>
            </FieldLabel>
            <Input
              {...register("newPassword")}
              type="password"
              autoComplete="new-password"
            />
            <FieldError errors={[errors.newPassword]} />
          </Field>

          <Field data-invalid={Boolean(errors.confirmNewPassword)}>
            <FieldLabel className="mb-1.5 block">
              Potvrdite novu lozinku <span className="text-red-500">*</span>
            </FieldLabel>
            <Input
              {...register("confirmNewPassword")}
              type="password"
              autoComplete="new-password"
            />
            <FieldError errors={[errors.confirmNewPassword]} />
          </Field>
        </div>

        {serverError && (
          <p className="text-sm text-red-500" role="alert">
            {serverError}
          </p>
        )}

        {isChanged && (
          <p
            className="text-sm text-green-600 dark:text-green-400"
            role="status"
          >
            Lozinka je promijenjena.
          </p>
        )}

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Čuvanje..." : "Promijeni lozinku"}
        </Button>
      </form>
    </Card>
  );
}
