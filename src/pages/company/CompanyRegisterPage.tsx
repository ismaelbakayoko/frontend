import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerCompanySchema, type RegisterCompanyFormValues } from '@/schemas/company.schema';
import { useRegisterCompany } from '@/hooks/useCompany';
import { getApiErrorMessage } from '@/lib/errors';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';

export function CompanyRegisterPage(): JSX.Element {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterCompanyFormValues>({ resolver: zodResolver(registerCompanySchema) });
  const registerCompanyMutation = useRegisterCompany();

  const onSubmit = (values: RegisterCompanyFormValues): void => {
    registerCompanyMutation.mutate(values);
  };

  return (
    <div className="mx-auto max-w-lg py-4 sm:py-8">
      <Card className="p-6 sm:p-8">
        <CardHeader>
          <CardTitle className="text-xl">Créer mon compte entreprise</CardTitle>
          <CardDescription>
            Renseignez les informations de votre entreprise. Une fois validée par un administrateur,
            vos achats seront automatiquement rattachés à votre entreprise et vous pourrez y ajouter
            des collaborateurs.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="companyName">Nom de l'entreprise</Label>
            <Input id="companyName" placeholder="BTP Excellence CI" {...register('companyName')} />
            <FormError message={errors.companyName?.message} />
          </div>

          <div>
            <Label htmlFor="legalName">Raison sociale (optionnel)</Label>
            <Input id="legalName" placeholder="BTP Excellence Côte d'Ivoire SARL" {...register('legalName')} />
            <FormError message={errors.legalName?.message} />
          </div>

          <div>
            <Label htmlFor="sector">Secteur d'activité (optionnel)</Label>
            <Input id="sector" placeholder="BTP / Construction" {...register('sector')} />
            <FormError message={errors.sector?.message} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="address">Adresse</Label>
              <Input id="address" placeholder="Boulevard VGE, Zone 4" {...register('address')} />
              <FormError message={errors.address?.message} />
            </div>

            <div>
              <Label htmlFor="city">Ville</Label>
              <Input id="city" placeholder="Abidjan" {...register('city')} />
              <FormError message={errors.city?.message} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="contactPhone">Téléphone (optionnel)</Label>
              <Input id="contactPhone" placeholder="+2250700000002" {...register('contactPhone')} />
              <FormError message={errors.contactPhone?.message} />
            </div>

            <div>
              <Label htmlFor="contactEmail">Email d'achat (optionnel)</Label>
              <Input
                id="contactEmail"
                type="email"
                placeholder="achats@entreprise.ci"
                {...register('contactEmail')}
              />
              <FormError message={errors.contactEmail?.message} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="businessRegistrationNumber">Numéro RCCM (optionnel)</Label>
              <Input id="businessRegistrationNumber" {...register('businessRegistrationNumber')} />
              <FormError message={errors.businessRegistrationNumber?.message} />
            </div>

            <div>
              <Label htmlFor="taxId">Numéro NIF (optionnel)</Label>
              <Input id="taxId" {...register('taxId')} />
              <FormError message={errors.taxId?.message} />
            </div>
          </div>

          {registerCompanyMutation.isError && (
            <FormError
              message={getApiErrorMessage(
                registerCompanyMutation.error,
                "Création du compte entreprise impossible",
              )}
            />
          )}

          <Button type="submit" className="w-full" disabled={registerCompanyMutation.isPending}>
            {registerCompanyMutation.isPending && <Spinner className="h-4 w-4 text-current" />}
            {registerCompanyMutation.isPending ? 'Création en cours...' : 'Créer mon compte entreprise'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
