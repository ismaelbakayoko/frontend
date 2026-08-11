import { z } from 'zod';

const identifierRefinement = <T extends { email?: string; phone?: string }>(data: T): boolean =>
  Boolean(data.email) || Boolean(data.phone);

export const registerSchema = z
  .object({
    email: z.string().email("Adresse email invalide").optional().or(z.literal('')),
    phone: z.string().optional().or(z.literal('')),
    password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
    fullName: z.string().min(2, 'Le nom complet est requis'),
  })
  .refine(identifierRefinement, {
    message: "Un email ou un numéro de téléphone est requis",
    path: ['email'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const loginSchema = z
  .object({
    email: z.string().email("Adresse email invalide").optional().or(z.literal('')),
    phone: z.string().optional().or(z.literal('')),
    password: z.string().min(1, 'Le mot de passe est requis'),
  })
  .refine(identifierRefinement, {
    message: "Un email ou un numéro de téléphone est requis",
    path: ['email'],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
