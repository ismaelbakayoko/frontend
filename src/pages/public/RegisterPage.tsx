import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { registerSchema, type RegisterFormValues } from '@/schemas/auth.schema';
import { useRegister } from '@/hooks/useAuth';
import { getApiErrorMessage } from '@/lib/errors';
import { AuthCard } from '@/components/auth/AuthCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { Label } from '@/components/ui/label';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';

export function RegisterPage(): JSX.Element {
  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema), mode: 'onChange' });
  const registerMutation = useRegister();

  const onSubmit = (values: RegisterFormValues): void => {
    registerMutation.mutate(values);
  };

  return (
    <AuthCard
      title="Créer un compte"
      description="Commandez vos matériaux et outils auprès des quincailleries de Côte d'Ivoire."
      footer={
        <>
          Déjà inscrit ?{' '}
          <Link to="/login" className="font-medium text-primary-600 hover:text-primary-700">
            Se connecter
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="fullName">Nom complet</Label>
          <Input
            id="fullName"
            autoComplete="name"
            aria-invalid={Boolean(errors.fullName)}
            {...registerField('fullName')}
          />
          <FormError message={errors.fullName?.message} />
        </div>

        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...registerField('email')}
          />
          <FormError message={errors.email?.message} />
        </div>

        <div>
          <Label htmlFor="phone">Téléphone (optionnel si email renseigné)</Label>
          <Input id="phone" type="tel" placeholder="+2250700000000" {...registerField('phone')} />
          <FormError message={errors.phone?.message} />
        </div>

        <div>
          <Label htmlFor="password">Mot de passe</Label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...registerField('password')}
          />
          <FormError message={errors.password?.message} />
        </div>

        {registerMutation.isError && (
          <FormError message={getApiErrorMessage(registerMutation.error, 'Inscription impossible')} />
        )}

        <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
          {registerMutation.isPending && <Spinner className="h-4 w-4 text-current" />}
          {registerMutation.isPending ? 'Création du compte...' : 'Créer mon compte'}
        </Button>
      </form>
    </AuthCard>
  );
}
