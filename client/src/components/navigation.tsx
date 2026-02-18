import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Projects", href: "/projects" },
  { label: "Booking", href: "/booking" },
];

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();

  const isHome = location === "/";

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-6 md:px-10 py-5"
        data-testid="nav-main"
      >
        <Link
          href="/"
          className="font-serif text-xl tracking-[0.3em] text-white mix-blend-difference"
          data-testid="link-logo"
        >
          PETRICHOR
        </Link>

        <Button
          size="icon"
          variant="ghost"
          className="text-white mix-blend-difference no-default-hover-elevate"
          onClick={() => setOpen(true)}
          data-testid="button-hamburger"
        >
          <Menu className="w-6 h-6" />
        </Button>
      </nav>

      <div
        className={`fixed inset-0 z-[200] transition-all duration-500 ${
          open ? "visible" : "invisible"
        }`}
      >
        <div
          className={`absolute inset-0 bg-black transition-opacity duration-500 ${
            open ? "opacity-95" : "opacity-0"
          }`}
          onClick={() => setOpen(false)}
        />

        <div className="relative z-10 flex flex-col items-center justify-center h-full">
          <Button
            size="icon"
            variant="ghost"
            className="absolute top-5 right-6 md:right-10 text-white no-default-hover-elevate"
            onClick={() => setOpen(false)}
            data-testid="button-close-menu"
          >
            <X className="w-6 h-6" />
          </Button>

          <div className="flex flex-col items-center gap-8">
            {navLinks.map((link, i) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`font-serif text-3xl md:text-5xl tracking-wider text-white/80 hover:text-white transition-all duration-300 ${
                  open
                    ? "translate-y-0 opacity-100"
                    : "translate-y-4 opacity-0"
                }`}
                style={{ transitionDelay: open ? `${i * 80 + 100}ms` : "0ms" }}
                data-testid={`link-nav-${link.label.toLowerCase()}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="absolute bottom-10 text-white/30 text-xs tracking-[0.3em] uppercase">
            Petrichor Studios
          </div>
        </div>
      </div>
    </>
  );
}
