import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  const navLinks = [
    { label: "Portfolio", id: "portfolio" },
    { label: "Projects", id: "projects" },
    { label: "Booking", id: "booking" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-background/95 backdrop-blur-md border-b"
          : "bg-transparent"
      }`}
      data-testid="nav-main"
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <button
          onClick={() => scrollTo("hero")}
          className={`font-serif text-xl tracking-wider transition-colors duration-300 ${
            scrolled ? "text-foreground" : "text-white"
          }`}
          data-testid="link-logo"
        >
          PETRICHOR
        </button>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollTo(link.id)}
              className={`text-xs font-medium tracking-[0.2em] uppercase transition-opacity duration-300 ${
                scrolled
                  ? "text-foreground opacity-70 hover:opacity-100"
                  : "text-white/70 hover:text-white"
              }`}
              data-testid={`link-nav-${link.id}`}
            >
              {link.label}
            </button>
          ))}
        </div>

        <Button
          size="icon"
          variant="ghost"
          className={`md:hidden ${scrolled ? "" : "text-white"}`}
          onClick={() => setMobileOpen(!mobileOpen)}
          data-testid="button-mobile-menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
      </div>

      <div
        className={`md:hidden transition-all duration-300 overflow-hidden ${
          mobileOpen ? "max-h-48 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="bg-background/95 backdrop-blur-md border-b px-6 pb-4 flex flex-col gap-2">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollTo(link.id)}
              className="text-left py-2 text-sm font-medium tracking-[0.15em] uppercase text-foreground opacity-70 hover:opacity-100 transition-opacity"
              data-testid={`link-mobile-${link.id}`}
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
