import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import type { Project } from "@shared/schema";

export default function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const { data: allProjects = [], isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  return (
    <section
      id="projects"
      className="py-24 md:py-32 px-6 bg-card"
      data-testid="section-projects"
    >
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="font-serif text-4xl md:text-5xl mb-4" data-testid="text-projects-title">
            Projects
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto text-sm leading-relaxed">
            In-depth look at our most significant collaborations and productions.
          </p>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i}>
                <Skeleton className="aspect-[16/10] rounded-md mb-4" />
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-6 w-48 mb-2" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {allProjects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="group cursor-pointer"
                onClick={() => setSelectedProject(project)}
                data-testid={`card-project-${project.id}`}
              >
                <div className="overflow-hidden rounded-md mb-4">
                  <img
                    src={project.coverImage}
                    alt={project.title}
                    className="w-full aspect-[16/10] object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <Badge variant="secondary" className="text-xs tracking-wider uppercase">
                    {project.category}
                  </Badge>
                  <span className="text-muted-foreground text-xs">{project.date}</span>
                </div>
                <h3 className="font-serif text-xl mb-2 group-hover:text-primary transition-colors duration-300">
                  {project.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 mb-3">
                  {project.description}
                </p>
                <span className="inline-flex items-center gap-1 text-xs tracking-[0.1em] uppercase text-primary font-medium">
                  View Project <ArrowRight className="w-3 h-3" />
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!selectedProject} onOpenChange={() => setSelectedProject(null)}>
        <DialogContent className="max-w-3xl p-0 overflow-hidden bg-background border-0 max-h-[90vh] overflow-y-auto">
          {selectedProject && (
            <div>
              <img
                src={selectedProject.coverImage}
                alt={selectedProject.title}
                className="w-full aspect-video object-cover"
              />
              <div className="p-6 md:p-8">
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <Badge variant="secondary" className="text-xs tracking-wider uppercase">
                    {selectedProject.category}
                  </Badge>
                  <span className="text-muted-foreground text-xs">{selectedProject.date}</span>
                  {selectedProject.client && (
                    <span className="text-muted-foreground text-xs">
                      &middot; {selectedProject.client}
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-3xl mb-4" data-testid="text-project-detail-title">
                  {selectedProject.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                  {selectedProject.description}
                </p>
                {selectedProject.images && selectedProject.images.length > 0 && (
                  <div className="grid grid-cols-2 gap-3">
                    {selectedProject.images.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt={`${selectedProject.title} - ${i + 1}`}
                        className="w-full aspect-[4/3] object-cover rounded-md"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
