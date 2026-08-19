import { ProfileForm } from '@/components/account/ProfileForm';

export function ProfilePage(): JSX.Element {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mon profil</h1>
        <p className="text-slate-600">Vos informations personnelles.</p>
      </div>

      <ProfileForm />
    </div>
  );
}
