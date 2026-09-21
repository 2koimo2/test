import Link from "next/link";
import { getSiteSettings } from "@/lib/data";
import Logo from "./Logo";
import NavLinks from "./NavLinks";

export default async function SiteHeader() {
  const { name, email } = await getSiteSettings();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <Link href="/" aria-label={`${name} 홈`}>
          <Logo />
        </Link>
        <div className="flex items-center gap-6">
          <NavLinks />
          {email ? (
            <a
              href={`mailto:${email}`}
              className="hidden items-center gap-2 rounded-full border border-foreground px-4 py-1.5 text-sm transition-colors hover:bg-foreground hover:text-background sm:inline-flex"
            >
              <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
              문의
            </a>
          ) : null}
        </div>
      </div>
    </header>
  );
}
