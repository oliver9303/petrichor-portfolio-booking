import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import type { PortfolioItem } from "@shared/schema";
import { ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: items = [], isLoading } = useQuery<PortfolioItem[]>({
    queryKey: ["/api/portfolio"],
  });

  const featured = items.filter((i) => i.featured);
  const rest = items.filter((i) => !i.featured);
  const heroItem = featured[0] || items[0];
  const secondaryItems = [...featured.slice(1), ...rest].slice(0, 5);

  return (
    <div className="bg-black min-h-screen" data-testid="page-home">
      <section className="relative h-screen" data-testid="section-hero">
        {heroItem ? (
          <img
            src={heroItem.imageUrl}
            alt={heroItem.title}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <img
            src="/images/hero-bg.png"
            alt="Hero"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80" />

        <div className="relative z-10 flex flex-col justify-end h-full pb-16 md:pb-24 px-6 md:px-10">
          <h1 className="font-serif text-5xl md:text-7xl lg:text-[8rem] text-white tracking-wider leading-none mb-3">
            PETRICHOR
          </h1>
          <p className="text-white/50 text-sm md:text-base tracking-[0.3em] uppercase font-light">
            Photo &amp; Film
          </p>
        </div>
      </section>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-[2px]">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/3] bg-neutral-900" />
          ))}
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 md:grid-cols-2 gap-[2px]" data-testid="section-grid-1">
            {secondaryItems.slice(0, 2).map((item) => (
              <div key={item.id} className="relative group overflow-hidden aspect-[4/3] md:aspect-[16/10]">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-[1.2s] group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                  <p className="text-white/50 text-[10px] tracking-[0.3em] uppercase mb-1">{item.category}</p>
                  <h3 className="text-white font-serif text-xl">{item.title}</h3>
                </div>
              </div>
            ))}
          </section>

          {secondaryItems.length > 2 && (
            <section className="relative h-[70vh] md:h-[80vh]" data-testid="section-feature">
              <img
                src={secondaryItems[2].imageUrl}
                alt={secondaryItems[2].title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
              <div className="relative z-10 flex flex-col justify-center h-full px-6 md:px-16 max-w-xl">
                <p className="text-white/40 text-[10px] tracking-[0.4em] uppercase mb-4">
                  {secondaryItems[2].category}
                </p>
                <h2 className="font-serif text-3xl md:text-5xl text-white leading-tight mb-4">
                  {secondaryItems[2].title}
                </h2>
                <p className="text-white/50 text-sm leading-relaxed max-w-sm">
                  {secondaryItems[2].description}
                </p>
              </div>
            </section>
          )}

          {secondaryItems.length > 3 && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-[2px]" data-testid="section-grid-2">
              {secondaryItems.slice(3, 5).map((item) => (
                <div key={item.id} className="relative group overflow-hidden aspect-[4/3] md:aspect-[16/10]">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-[1.2s] group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                    <p className="text-white/50 text-[10px] tracking-[0.3em] uppercase mb-1">{item.category}</p>
                    <h3 className="text-white font-serif text-xl">{item.title}</h3>
                  </div>
                </div>
              ))}
            </section>
          )}

          <section className="py-20 md:py-32 flex flex-col items-center text-center px-6">
            <p className="text-white/30 text-[10px] tracking-[0.4em] uppercase mb-6">Explore</p>
            <div className="flex flex-col md:flex-row items-center gap-6 md:gap-12">
              <Link
                href="/portfolio"
                className="group flex items-center gap-3 text-white/70 hover:text-white transition-colors duration-300"
                data-testid="link-cta-portfolio"
              >
                <span className="font-serif text-2xl md:text-3xl tracking-wider">Portfolio</span>
                <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/booking"
                className="group flex items-center gap-3 text-white/70 hover:text-white transition-colors duration-300"
                data-testid="link-cta-booking"
              >
                <span className="font-serif text-2xl md:text-3xl tracking-wider">Book a Session</span>
                <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </section>
        </>
      )}

      <footer className="border-t border-white/10 py-8 px-6 text-center">
        <p className="text-white/20 text-xs tracking-[0.2em]">
          &copy; {new Date().getFullYear()} Petrichor Studios
        </p>
      </footer>
    </div>
  );
}
