import { ShopButton } from "@/components/shop/ui/button";
import { TextField } from "@/components/shop/ui/text-field";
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

export function PasswordForm() {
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
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      className="flex flex-col gap-6 rounded-xl bg-shop-card p-6 lg:p-8"
    >
      <div>
        <h2 className="ns-display ns-h3">Promjena lozinke</h2>
        <p className="mt-1 text-[15px] leading-6 text-shop-body">
          Nova lozinka mora imati najmanje 8 karaktera, slovo i cifru.
        </p>
      </div>

      <TextField
        label="Trenutna lozinka"
        required
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register("currentPassword")}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <TextField
          label="Nova lozinka"
          required
          type="password"
          autoComplete="new-password"
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />
        <TextField
          label="Potvrdite novu lozinku"
          required
          type="password"
          autoComplete="new-password"
          error={errors.confirmNewPassword?.message}
          {...register("confirmNewPassword")}
        />
      </div>

      {serverError && (
        <p role="alert" className="text-sm leading-5 text-persimmon">
          {serverError}
        </p>
      )}

      {isChanged && (
        <p
          role="status"
          className="text-sm leading-5 font-semibold text-biscay-800"
        >
          Lozinka je promijenjena.
        </p>
      )}

      <ShopButton
        type="submit"
        variant="secondary"
        disabled={isSubmitting}
        className="self-start"
      >
        {isSubmitting ? "Čuvanje…" : "Promijeni lozinku"}
      </ShopButton>
    </form>
  );
}
