import type { CSSProperties } from "react";
import Image from "next/image";
import type { Project } from "@/content/projects";
import { getChapter } from "@/content/chapters";
import { EasyHireScreen, LuwasScreen } from "@/components/home/WorkChapters";

/**
 * A project's cover: its real screen in a browser or phone frame, on the
 * project's own colour where it has one. Replaces the old plates, which had
 * the name and tags printed into the picture — the page already says those.
 *
 * `data-shared` marks it as the element that flies between pages: the next
 * project teaser grows into the next case study's cover.
 */
export function ProjectCover({
  project,
  priority = false,
  sizes = "100vw",
}: {
  project: Project;
  priority?: boolean;
  sizes?: string;
}) {
  const chapter = getChapter(project.slug);
  const theme = chapter?.theme;
  const mobile = project.kind === "mobile";

  return (
    <div
      data-shared
      className="cover"
      data-kind={project.kind}
      style={theme ? ({ "--ch-bg": theme.bg } as CSSProperties) : undefined}
    >
      {mobile ? (
        <div className="cover__phone">
          <Image
            src={project.screen}
            alt={`${project.name} — app screen`}
            fill
            sizes="(min-width: 768px) 18vw, 40vw"
            preload={priority}
            fetchPriority={priority ? "high" : "auto"}
            loading={priority ? "eager" : "lazy"}
            className="object-cover object-top"
          />
        </div>
      ) : (
        <div className="cover__frame">
          <div aria-hidden="true" className="chapter__chrome">
            <span />
            <span />
            <span />
          </div>
          <div className="chapter__screen">
            {chapter?.rebuilt === "easyhire" ? (
              <EasyHireScreen />
            ) : chapter?.rebuilt === "luwas" ? (
              <LuwasScreen />
            ) : (
              <Image
                src={project.screen}
                alt={`${project.name} — website`}
                fill
                sizes={sizes}
                preload={priority}
                fetchPriority={priority ? "high" : "auto"}
                loading={priority ? "eager" : "lazy"}
                className="object-cover object-top"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
