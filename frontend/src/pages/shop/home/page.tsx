import { PageMeta } from "@/components/shared/page-meta";

// Privremena početna stranica prodavnice (K-05 dolazi u fazi 3)
export default function HomePage() {
  return (
    <>
      <PageMeta title="NetSpec – mrežna oprema" description="Online prodavnica mrežne i telekomunikacione opreme" />
      <div className="rounded-2xl border border-gray-200 bg-white p-8 dark:border-gray-800 dark:bg-white/3">
        <h1 className="mb-2 text-2xl font-semibold text-gray-900 dark:text-white">
          Dobrodošli u NetSpec
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Prodavnica je u izradi. Katalog, filteri i poređenje proizvoda dolaze uskoro.
        </p>
      </div>
    </>
  );
}
