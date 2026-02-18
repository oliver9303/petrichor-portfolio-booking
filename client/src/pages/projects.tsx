import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import type { Project } from "@shared/schema";

export default function ProjectsPage() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const { data: allProjects = [], isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-20" data-testid="page-projects">
      <div className="px-6 md:px-10 max-w-7xl mx-auto">
        <div className="mb-16">
          <h1 className="font-serif text-4xl md:text-6xl tracking-wider mb-4" data-testid="text-projects-title">
            Projects
          </h1>
          <p className="text-white/40 text-sm max-w-lg leading-relaxed">
            In-depth look at our most significant collaborations and productions.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-16">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i}>
                <Skeleton className="aspect-[21/9] bg-neutral-900 mb-6" />
                <Skeleton className="h-6 w-48 bg-neutral-900 mb-3" />
                <Skeleton className="h-4 w-full bg-neutral-900" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {allProjects.map((project) => (
              <div
                key={project.id}
                className="group cursor-pointer"
                onClick={() => setSelectedProject(project)}
                data-testid={`card-project-${project.id}`}
              >
                <div className="relative overflow-hidden">
                  <img
                    src={project.coverImage}
                    alt={project.title}
                    className="w-full aspect-[21/9] object-cover transition-transform duration-[1.2s] group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <span className="text-white/40 text-[10px] tracking-[0.3em] uppercase">{project.category}</span>
                      <span className="text-white/20 text-[10px]">&middot;</span>
                      <span className="text-white/40 text-[10px] tracking-wider">{project.date}</span>
                    </div>
                    <h3 className="font-serif text-2xl md:text-3xl text-white mb-2">
                      {project.title}
                    </h3>
                    <p className="text-white/40 text-sm leading-relaxed max-w-2xl line-clamp-2">
                      {project.description}
                    </p>
                    <span className="inline-flex items-center gap-1 text-[10px] tracking-[0.2em] uppercase text-white/50 mt-4 group-hover:text-white/80 transition-colors">
                      View Project <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!selectedProject} onOpenChange={() => setSelectedProject(null)}>
        <DialogContent className="max-w-3xl p-0 overflow-hidden bg-neutral-950 border-neutral-800 max-h-[90vh] overflow-y-auto">
          {selectedProject && (
            <div>
              <img
                src={selectedProject.coverImage}
                alt={selectedProject.title}
                className="w-full aspect-video object-cover"
              />
              <div className="p-6 md:p-8">
                <div className="flex items-center gap-3 mb-3 flex-wrap">
                  <span className="text-white/40 text-[10px] tracking-[0.3em] uppercase">{selectedProject.category}</span>
                  <span className="text-white/20 text-[10px]">&middot;</span>
                  <span className="text-white/40 text-[10px]">{selectedProject.date}</span>
                  {selectedProject.client && (
                    <>
                      <span className="text-white/20 text-[10px]">&middot;</span>
                      <span className="text-white/40 text-[10px]">{selectedProject.client}</span>
                    </>
                  )}
                </div>
                <h3 className="font-serif text-3xl text-white mb-4" data-testid="text-project-detail-title">
                  {selectedProject.title}
                </h3>
                <p className="text-white/50 text-sm leading-relaxed mb-6">
                  {selectedProject.description}
                </p>
                {selectedProject.images && selectedProject.images.length > 0 && (
                  <div className="grid grid-cols-2 gap-[2px]">
                    {selectedProject.images.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt={`${selectedProject.title} - ${i + 1}`}
                        className="w-full aspect-[4/3] object-cover"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
