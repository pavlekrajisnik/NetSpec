import { Reveal } from "@/components/shop/motion/reveal";
import { Icon } from "@/components/shop/ui/icon";
import { PageIntro } from "@/components/shop/ui/page-intro";
import { ShopSection } from "@/components/shop/ui/section";
import { PageMeta } from "@/components/shared/page-meta";
import { apiRequest } from "@/lib/api";
import type { Profile } from "@/types/account";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { PasswordForm } from "./parts/password-form";
import { ProfileForm } from "./parts/profile-form";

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
    <>
      <PageMeta
        title="Moj profil | NetSpec"
        description="Vaši podaci, adresa dostave i promjena lozinke."
      />

      <ShopSection className="flex flex-col gap-8 !pt-6 lg:gap-12">
        <PageIntro
          title="Moj profil"
          subtitle={profile ? profile.email : undefined}
          actions={
            <Link
              to="/wishlist"
              className="ns-link ns-link-hidden text-base font-semibold text-biscay"
            >
              Lista želja
              <Icon name="arrow-up-right" size={18} className="ns-link-arrow" />
            </Link>
          }
        />

        {isLoading && <p className="ns-body">Učitavanje…</p>}

        {!isLoading && loadError && (
          <p role="alert" className="text-base text-persimmon">
            {loadError}
          </p>
        )}

        {profile && (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_424px] lg:gap-5">
            <Reveal as="div">
              <ProfileForm profile={profile} onSaved={setProfile} />
            </Reveal>
            <Reveal as="div" delay={120}>
              <PasswordForm />
            </Reveal>
          </div>
        )}
      </ShopSection>
    </>
  );
}
