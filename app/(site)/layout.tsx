import Link from "next/link";
import { Logo } from "@/components/Logo";
import { exigerProfil } from "@/lib/session";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const profil = await exigerProfil();
  const liens = [
    { href: "/", libelle: "Accueil" },
    { href: "/coproprietes", libelle: "Copropriétés" },
    { href: "/travaux", libelle: "Fiches travaux" },
    ...(profil.role === "admin" ? [{ href: "/membres", libelle: "Membres" }] : []),
  ];
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <Logo />
            <span>Front de neige</span>
          </Link>
          <nav className="flex flex-1 flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-slate-700">
            {liens.map((l) => (
              <Link key={l.href} href={l.href} className="rounded px-1 py-1 hover:text-sky-700">
                {l.libelle}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3 text-sm">
            <Link href="/compte" className="text-slate-700 hover:text-sky-700">
              {profil.nom || profil.email}
            </Link>
            <form action="/auth/deconnexion" method="post">
              <button className="text-slate-500 hover:text-rose-700">Se déconnecter</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-2 px-4 py-4 text-xs text-slate-500">
          <span>Espace réservé aux conseils syndicaux du Front de neige d&apos;Isola 2000.</span>
          <Link href="/charte" className="hover:text-sky-700">
            Charte d&apos;usage et données personnelles
          </Link>
        </div>
      </footer>
    </div>
  );
}
