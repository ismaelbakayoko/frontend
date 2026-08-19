import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { loginSchema, type LoginFormValues } from '@/schemas/auth.schema';
import { useForgotPassword, useLogin } from '@/hooks/useAuth';
import { getApiErrorMessage } from '@/lib/errors';
import { AuthCard } from '@/components/auth/AuthCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { Label } from '@/components/ui/label';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';

export function LoginPage(): JSX.Element {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema), mode: 'onChange' });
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
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Mot de passe</Label>
            <ForgotPasswordTrigger />
          </div>
          <PasswordInput
            id="password"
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

function ForgotPasswordTrigger(): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const forgotPasswordMutation = useForgotPassword();

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="text-xs font-medium text-primary-600 hover:text-primary-700"
      >
        Mot de passe oublié ?
      </button>
    );
  }

  const onSend = (): void => {
    if (!email) return;
    forgotPasswordMutation.mutate(email, {
      onSuccess: () => {
        toast.success('Si ce compte existe, un lien de réinitialisation vient de lui être envoyé');
        setIsOpen(false);
        setEmail('');
      },
    });
  };

  return (
    <div className="flex items-center gap-1">
      <Input
        type="email"
        placeholder="Votre email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="h-8 w-40 text-xs"
      />
      <Button
        type="button"
        size="sm"
        className="h-8 px-2 text-xs"
        disabled={forgotPasswordMutation.isPending || !email}
        onClick={onSend}
      >
        Envoyer
      </Button>
    </div>
  );
}
