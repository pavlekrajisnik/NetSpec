import { z } from "zod";

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email je obavezan")
    .email("Molim Vas unesite svoju email adresu"),
  password: z.string().min(1, "Lozinka je obavezna"),
  keepLoggedIn: z.boolean().optional(),
});

export type SignInFormData = z.infer<typeof signInSchema>;
