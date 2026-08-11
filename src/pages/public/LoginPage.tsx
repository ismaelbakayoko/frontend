import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { loginSchema, type LoginFormValues } from '@/schemas/auth.schema';
import { useLogin } from '@/hooks/useAuth';
import { getApiErrorMessage } from '@/lib/errors';
import { AuthCard } from '@/components/auth/AuthCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';

export function LoginPage(): JSX.Element {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });
  const loginMutation = useLogin();

  const onSubmit = (values: LoginFormValues): void => {
    loginMutation.mutate(values);
  };

  return (
    <AuthCard
      title="Content de vous revoir"
      description="Connectez-vous pour accéder à votre espace."
      footer={
        <>
          Pas encore de compte ?{' '}
          <Link to="/register" className="font-medium text-primary-600 hover:text-primary-700">
            S'inscrire
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
          />
          <FormError message={errors.email?.message} />
        </div>

        <div>
          <Label htmlFor="phone">Téléphone (optionnel si email renseigné)</Label>
          <Input id="phone" type="tel" placeholder="+2250700000000" {...register('phone')} />
          <FormError message={errors.phone?.message} />
        </div>

        <div>
          <Label htmlFor="password">Mot de passe</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            {...register('password')}
          />
          <FormError message={errors.password?.message} />
        </div>

        {loginMutation.isError && (
          <FormError message={getApiErrorMessage(loginMutation.error, 'Connexion impossible')} />
        )}

        <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
          {loginMutation.isPending && <Spinner className="h-4 w-4 text-current" />}
          {loginMutation.isPending ? 'Connexion...' : 'Se connecter'}
        </Button>
      </form>
    </AuthCard>
  );
}
