import { z } from 'zod';

export const registerCompanySchema = z.object({
  companyName: z.string().min(2, "Le nom de l'entreprise est requis"),
  legalName: z.string().optional().or(z.literal('')),
  sector: z.string().optional().or(z.literal('')),
  address: z.string().min(3, "L'adresse est requise"),
  city: z.string().min(2, 'La ville est requise'),
  contactPhone: z.string().optional().or(z.literal('')),
  contactEmail: z.string().email('Adresse email invalide').optional().or(z.literal('')),
  businessRegistrationNumber: z.string().optional().or(z.literal('')),
  taxId: z.string().optional().or(z.literal('')),
});

export type RegisterCompanyFormValues = z.infer<typeof registerCompanySchema>;
