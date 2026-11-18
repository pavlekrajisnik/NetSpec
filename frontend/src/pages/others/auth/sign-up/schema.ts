import { z } from "zod";

// Ista pravila kao na backendu (RegisterRequest.cs), da korisnik odmah vidi grešku
const namePattern = /^[\p{L} -]{2,50}$/u;
const passwordPattern = /^(?=.*\p{L})(?=.*\d).{8,}$/u;

export const signUpSchema = z
  .object({
    fname: z
      .string()
      .trim()
      .min(1, "Ime je obavezno")
      .regex(namePattern, "Ime mora imati 2–50 karaktera (slova, razmak i crtica)"),
    lname: z
      .string()
      .trim()
      .min(1, "Prezime je obavezno")
      .regex(namePattern, "Prezime mora imati 2–50 karaktera (slova, razmak i crtica)"),
    email: z
      .string()
      .trim()
      .min(1, "Email je obavezan")
      .email("Unesite ispravnu email adresu"),
    password: z
      .string()
      .min(1, "Lozinka je obavezna")
      .regex(
        passwordPattern,
        "Lozinka mora imati najmanje 8 karaktera, bar jedno slovo i jednu cifru",
      ),
    confirmPassword: z.string().min(1, "Potvrdite lozinku"),
    terms: z.boolean().refine((val) => val === true, {
      message: "Morate prihvatiti uslove korištenja",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Lozinke se ne poklapaju",
    path: ["confirmPassword"],
  });

export type SignUpFormData = z.infer<typeof signUpSchema>;
