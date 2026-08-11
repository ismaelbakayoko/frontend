import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerVendorSchema, type RegisterVendorFormValues } from '@/schemas/vendor.schema';
import { useRegisterVendor } from '@/hooks/useVendor';
import { getApiErrorMessage } from '@/lib/errors';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';

export function VendorRegisterPage(): JSX.Element {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterVendorFormValues>({ resolver: zodResolver(registerVendorSchema) });
  const registerVendorMutation = useRegisterVendor();

  const onSubmit = (values: RegisterVendorFormValues): void => {
    registerVendorMutation.mutate(values);
  };

  return (
    <div className="mx-auto max-w-lg py-4 sm:py-8">
      <Card className="p-6 sm:p-8">
        <CardHeader>
          <CardTitle className="text-xl">Créer ma boutique</CardTitle>
          <CardDescription>
            Renseignez les informations de votre quincaillerie ou magasin de matériaux. Votre boutique sera
            visible dès validation par un administrateur.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="shopName">Nom de la boutique</Label>
            <Input id="shopName" placeholder="Quincaillerie Awa & Fils" {...register('shopName')} />
            <FormError message={errors.shopName?.message} />
          </div>

          <div>
            <Label htmlFor="shopDescription">Description (optionnel)</Label>
            <Textarea id="shopDescription" rows={3} {...register('shopDescription')} />
            <FormError message={errors.shopDescription?.message} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="address">Adresse</Label>
              <Input id="address" placeholder="Rue des Jardins, Cocody" {...register('address')} />
              <FormError message={errors.address?.message} />
            </div>

            <div>
              <Label htmlFor="city">Ville</Label>
              <Input id="city" placeholder="Abidjan" {...register('city')} />
              <FormError message={errors.city?.message} />
            </div>
          </div>

          <div>
            <Label htmlFor="coverageZones">Zones de livraison couvertes (optionnel)</Label>
            <Input id="coverageZones" placeholder="Cocody, Marcory, Yopougon" {...register('coverageZones')} />
            <FormError message={errors.coverageZones?.message} />
          </div>

          <div>
            <Label htmlFor="businessRegistrationNumber">Numéro de registre de commerce (optionnel)</Label>
            <Input id="businessRegistrationNumber" {...register('businessRegistrationNumber')} />
            <FormError message={errors.businessRegistrationNumber?.message} />
          </div>

          {registerVendorMutation.isError && (
            <FormError
              message={getApiErrorMessage(registerVendorMutation.error, 'Création de la boutique impossible')}
            />
          )}

          <Button type="submit" className="w-full" disabled={registerVendorMutation.isPending}>
            {registerVendorMutation.isPending && <Spinner className="h-4 w-4 text-current" />}
            {registerVendorMutation.isPending ? 'Création en cours...' : 'Créer ma boutique'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
