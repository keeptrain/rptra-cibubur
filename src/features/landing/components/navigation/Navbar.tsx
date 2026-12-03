import Link from "next/link";
import { getCurrentUser } from "@/features/auth/lib/getUser";
import RptraIcon from "@/components/shared/RptraIcon";
import { LANDING_NAV_LINKS } from "../../constants/navigations";
import MobileNavMenu from "./MobileNavMenu";
import LandingNavLink from "./LandingNavLink";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { name: "Fasilitas", href: "#facilities" },
  // { name: "Jadwal Operasi", href: "#hero" },
  // { name: "Blog", href: "#hero" },
  { name: "Sosial Media", href: "#social-media" },
];

export default async function Navbar() {
  const user = await getCurrentUser();
  const isLoggedIn = !!user;

  return (
    <header className="sticky top-0 z-100 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Logo */}
            <Link href="/">
              <RptraIcon />
            </Link>

            {/* Desktop Navigation Links (Server Rendered Next.js Links) */}
            <div>
              <nav className="hidden items-center gap-6 md:flex">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    className="text-sm font-medium text-gray-700 hover:text-gray-900"
                  >
                    {link.name}
                  </a>
                ))}
              </nav>
            </div>
          </div>

          {/* Desktop Status & CTA Button */}
          <div className="hidden items-center gap-3 md:flex">
            <LoginOrDashboardButton isLoggedIn={isLoggedIn} />
          </div>

          {/* Isolated Client Component for Mobile Navigation */}
          <MobileNavMenu>
            <nav className="flex flex-col items-start gap-2">
              <SharedNavigations />
            </nav>
            <LoginOrDashboardButton isLoggedIn={isLoggedIn} />
          </MobileNavMenu>
        </div>
      </div>
    </header>
  );
}

function SharedNavigations() {
  return (
    <>
      {LANDING_NAV_LINKS.map((link) => (
        <LandingNavLink key={link.name} link={link} />
      ))}
    </>
  );
}

export function LoginOrDashboardButton({ isLoggedIn }: { isLoggedIn: boolean }) {
  return isLoggedIn ? (
    <Button asChild size="lg" className="w-full md:w-fit">
      <Link href="/dashboard">Dashboard</Link>
    </Button>
  ) : (
    <Button asChild size="lg" className="w-full md:w-fit">
      <Link href="/login">Masuk</Link>
    </Button>
  );
}
