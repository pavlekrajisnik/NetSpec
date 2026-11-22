import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Spinner } from "@/components/ui/spinner";
import { apiRequest } from "@/lib/api";
import type { Profile } from "@/types/account";
import { useEffect, useState } from "react";
import PasswordForm from "./password-form";
import ProfileForm from "./profile-form";

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Pri otvaranju stranice dohvatamo podatke prijavljenog korisnika
  useEffect(() => {
    apiRequest<Profile>("/account/profile")
      .then((data) => setProfile(data))
      .catch(() =>
        setLoadError("Podatke nije moguće učitati. Pokušajte ponovo."),
      )
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      <PageMeta
        title="Moj profil | NetSpec"
        description="Podaci korisničkog naloga i promjena lozinke"
      />
      <PageBreadcrumb pageTitle="Moj profil" />

      {isLoading && (
        <div className="flex min-h-60 items-center justify-center">
          <Spinner className="size-8" />
        </div>
      )}

      {!isLoading && loadError && (
        <p className="text-sm text-red-500" role="alert">
          {loadError}
        </p>
      )}

      {profile && (
        <div className="space-y-6">
          <ProfileForm profile={profile} onSaved={setProfile} />
          <PasswordForm />
        </div>
      )}
    </div>
  );
}
