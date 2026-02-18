import { SiInstagram, SiVimeo, SiYoutube } from "react-icons/si";
import { Mail } from "lucide-react";

export default function Footer() {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="border-t py-16 px-6" data-testid="section-footer">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          <div>
            <h3 className="font-serif text-2xl tracking-wider mb-3">PETRICHOR</h3>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
              Professional photo and video production for athletes, events, and brands.
              Based in Scandinavia, available worldwide.
            </p>
          </div>

          <div>
            <h4 className="text-xs tracking-[0.2em] uppercase font-medium mb-4">
              Navigation
            </h4>
            <ul className="space-y-2">
              {[
                { label: "Portfolio", id: "portfolio" },
                { label: "Projects", id: "projects" },
                { label: "Booking", id: "booking" },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => scrollTo(link.id)}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid={`link-footer-${link.id}`}
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs tracking-[0.2em] uppercase font-medium mb-4">
              Connect
            </h4>
            <div className="flex items-center gap-3 mb-4">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors bg-muted"
                data-testid="link-social-instagram"
              >
                <SiInstagram className="w-4 h-4" />
              </a>
              <a
                href="https://vimeo.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors bg-muted"
                data-testid="link-social-vimeo"
              >
                <SiVimeo className="w-4 h-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors bg-muted"
                data-testid="link-social-youtube"
              >
                <SiYoutube className="w-4 h-4" />
              </a>
            </div>
            <a
              href="mailto:hello@petrichorstudios.com"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-footer-email"
            >
              <Mail className="w-4 h-4" />
              hello@petrichorstudios.com
            </a>
          </div>
        </div>

        <div className="border-t pt-6">
          <p className="text-muted-foreground text-xs text-center">
            &copy; {new Date().getFullYear()} Petrichor Studios. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
