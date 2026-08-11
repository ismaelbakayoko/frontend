import { z } from 'zod';

export const registerVendorSchema = z.object({
  shopName: z.string().min(2, 'Le nom de la boutique est requis'),
  shopDescription: z.string().optional().or(z.literal('')),
  address: z.string().min(3, "L'adresse est requise"),
  city: z.string().min(2, 'La ville est requise'),
  // Saisie libre séparée par des virgules (ex. "Cocody, Marcory"), convertie en tableau à l'envoi.
  coverageZones: z.string().optional().or(z.literal('')),
  businessRegistrationNumber: z.string().optional().or(z.literal('')),
});

export type RegisterVendorFormValues = z.infer<typeof registerVendorSchema>;
