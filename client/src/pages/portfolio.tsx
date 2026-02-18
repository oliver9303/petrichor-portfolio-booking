import { useState } from "react";
import { Play } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import type { PortfolioItem } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

const categories = ["All", "Hyrox", "Portrait", "Events", "Nature", "Commercial"];

export default function PortfolioPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);

  const { data: items = [], isLoading } = useQuery<PortfolioItem[]>({
    queryKey: ["/api/portfolio"],
  });

  const filtered =
    activeCategory === "All"
      ? items
      : items.filter((item) => item.category === activeCategory);

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-20" data-testid="page-portfolio">
      <div className="px-6 md:px-10 max-w-7xl mx-auto">
        <div className="mb-16">
          <h1 className="font-serif text-4xl md:text-6xl tracking-wider mb-4" data-testid="text-portfolio-title">
            Portfolio
          </h1>
          <p className="text-white/40 text-sm max-w-lg leading-relaxed">
            A selection of our finest work across sports, events, and creative productions.
          </p>
        </div>

        <div className="flex gap-3 mb-12 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 text-xs tracking-[0.2em] uppercase rounded-md transition-all duration-300 ${
                activeCategory === cat
                  ? "bg-white text-black"
                  : "text-white/40 hover:text-white/80"
              }`}
              data-testid={`button-filter-${cat.toLowerCase()}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[2px]">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/3] bg-neutral-900" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[2px]">
            {filtered.map((item) => (
              <div
                key={item.id}
                className={`relative group cursor-pointer overflow-hidden ${
                  item.featured ? "sm:col-span-2 sm:row-span-2" : ""
                }`}
                onClick={() => setSelectedItem(item)}
                data-testid={`card-portfolio-${item.id}`}
              >
                <div className="aspect-[4/3]">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-[1.2s] group-hover:scale-[1.03]"
                  />
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-5">
                  <p className="text-white/50 text-[10px] tracking-[0.3em] uppercase mb-1">
                    {item.category}
                  </p>
                  <h3 className="text-white font-serif text-lg">{item.title}</h3>
                </div>

                {item.type === "video" && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20">
                      <Play className="w-6 h-6 text-white ml-0.5" fill="white" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden bg-neutral-950 border-neutral-800">
          {selectedItem && (
            <div>
              <div className="relative">
                <img
                  src={selectedItem.imageUrl}
                  alt={selectedItem.title}
                  className="w-full aspect-video object-cover"
                />
                {selectedItem.type === "video" && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20">
                      <Play className="w-9 h-9 text-white ml-1" fill="white" />
                    </div>
                  </div>
                )}
              </div>
              <div className="p-6">
                <p className="text-white/40 text-[10px] tracking-[0.3em] uppercase mb-2">
                  {selectedItem.category} &middot; {selectedItem.type}
                </p>
                <h3 className="font-serif text-2xl text-white mb-2" data-testid="text-lightbox-title">
                  {selectedItem.title}
                </h3>
                <p className="text-white/50 text-sm leading-relaxed">
                  {selectedItem.description}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
