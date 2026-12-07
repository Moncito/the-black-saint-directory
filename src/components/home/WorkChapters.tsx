"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import { chapters, type Chapter } from "@/content/chapters";
import { getProject, projects, type Project } from "@/content/projects";
import { gsap } from "@/lib/gsap";
import { useScrollScene } from "@/lib/useScrollScene";
import { TLink } from "@/components/Transition";
import { Badge, SectionHead } from "@/components/ui";

/**
 * Selected work as chapters (prototype).
 *
 * Each project gets the whole screen. On desktop a chapter pins while its demo
 * plays out with scroll, then the next chapter slides up over it. Web projects
 * sit in a browser frame that runs off the edge; apps get a tilted phone and
 * their own colour world. Next to the screen, one thing the product does is
 * rebuilt in HTML — real text, not a picture of it.
 *
 * Without motion every chapter is a plain section, its demo in the finished
 * state.
 */

const pad = (n: number) => String(n).padStart(2, "0");

type Item = { chapter: Chapter; project: Project };
const items: Item[] = chapters
  .map((chapter) => ({ chapter, project: getProject(chapter.slug) }))
  .filter((x): x is Item => !!x.project);

export function WorkChapters() {
  const root = useRef<HTMLElement>(null);

  useScrollScene(root, (el) => {
    const mm = gsap.matchMedia();
    const blocks = gsap.utils.toArray<HTMLElement>(".chapter", el);

    mm.add(
      { desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" },
      (context) => {
        const { desktop } = context.conditions as { desktop: boolean };

        blocks.forEach((block, index) => {
          const stage = block.querySelector<HTMLElement>(".chapter__stage")!;
          // Desktop: scrub across the pinned length. Phones: as it passes.
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: desktop
              ? { trigger: block, start: "top top", end: "bottom bottom", scrub: 0.6 }
              : { trigger: stage, start: "top 75%", end: "bottom 60%", scrub: 0.6 },
          });
          buildChapter(tl, stage);

          // The chapter underneath sinks back as the next one covers it.
          const next = blocks[index + 1];
          if (desktop && next) {
            gsap.to(stage, {
              scale: 0.92,
              filter: "brightness(0.35)",
              ease: "none",
              scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
            });
          }
        });
      },
    );
    return () => mm.revert();
  });

  return (
    <section ref={root} className="chapters" aria-label="Selected work">
      <div className="gutter">
        <SectionHead index="02" label="Selected work" />
      </div>

      {items.map(({ chapter, project }, i) => (
        <div
          key={project.slug}
          className="chapter"
          data-kind={project.kind}
          data-last={i === items.length - 1 ? "" : undefined}
          style={
            {
              zIndex: i + 1,
              ...(chapter.theme && {
                "--ch-bg": chapter.theme.bg,
                "--ch-ink": chapter.theme.ink,
                "--ch-accent": chapter.theme.accent,
              }),
            } as CSSProperties
          }
        >
          <article className="chapter__stage" data-themed={chapter.theme ? "" : undefined}>
            {project.kind === "mobile" ? (
              <MobileChapter chapter={chapter} project={project} count={`${pad(i + 1)} / ${pad(items.length)}`} />
            ) : (
              <WebChapter chapter={chapter} project={project} count={`${pad(i + 1)} / ${pad(items.length)}`} />
            )}
          </article>
        </div>
      ))}

      <div className="gutter chapters__more">
        <TLink href="/work" data-cursor="Open" className="chapters__more-link group">
          <span className="t-label text-fog">
            {pad(projects.length - items.length)} more projects
          </span>
          <span className="t-h2">
            See all work <span aria-hidden="true">→</span>
          </span>
        </TLink>
      </div>
    </section>
  );
}

/* ---------- animation ---------- */

function buildChapter(tl: gsap.core.Timeline, stage: HTMLElement) {
  const q = gsap.utils.selector(stage);
  const frame = q(".chapter__frame");
  const shot = q(".chapter__shot");
  const phone = q(".chapter__phone");

  if (frame.length) tl.from(frame, { xPercent: 18, duration: 0.3 }, 0);
  if (shot.length) tl.fromTo(shot, { scale: 1.12 }, { scale: 1, duration: 0.6 }, 0);
  if (phone.length) tl.from(phone, { yPercent: 14, rotate: 2, duration: 0.4 }, 0);

  // Pipeline: each step lights up in turn, then the result.
  const steps = q(".pipeline__step");
  if (steps.length) {
    tl.fromTo(q(".pipeline__rail span"), { scaleY: 0 }, { scaleY: 1, duration: 0.45 }, 0.1);
    steps.forEach((step, i) =>
      tl.fromTo(step, { opacity: 0.25 }, { opacity: 1, duration: 0.08 }, 0.1 + i * 0.17),
    );
    tl.from(q(".pipeline__done"), { opacity: 0, y: 12, duration: 0.1 }, 0.62);
  }

  // Booking: the Taglish types in, then the card fills row by row.
  const input = q<HTMLElement>(".booking__input-text")[0];
  if (input) {
    const full = input.dataset.text ?? input.textContent ?? "";
    const typed = { n: 0 };
    tl.fromTo(
      typed,
      { n: 0 },
      {
        n: full.length,
        duration: 0.25,
        onUpdate: () => {
          input.textContent = full.slice(0, Math.round(typed.n));
        },
      },
      0.05,
    );
    tl.from(q(".booking__model"), { opacity: 0, duration: 0.06 }, 0.32);
    tl.from(q(".booking__head"), { opacity: 0, y: 10, duration: 0.08 }, 0.38);
    q(".booking__row").forEach((row, i) =>
      tl.from(row, { opacity: 0, x: -14, duration: 0.07 }, 0.46 + i * 0.07),
    );
    tl.from(q(".booking__footer"), { opacity: 0, duration: 0.06 }, 0.76);
  }

  // Hold the finished state for the rest of the pinned length.
  tl.to({}, { duration: 0.2 });
}

/* ---------- chapters ---------- */

type Props = { chapter: Chapter; project: Project; count: string };

function Copy({ chapter, project, count }: Props) {
  return (
    <div className="chapter__copy">
      <p className="t-label chapter__muted">
        {count} <span className="ml-3">{chapter.kind}</span>
      </p>
      <h3 className="chapter__name">{project.name}</h3>
      {project.badge && <Badge>{project.badge}</Badge>}
      <p className="t-body chapter__line">{chapter.line}</p>
      {chapter.note && <p className="t-label chapter__note">{chapter.note}</p>}
      {chapter.points.length > 0 && (
        <ul className="chapter__points t-label">
          {chapter.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      <TLink href={`/work/${project.slug}`} data-cursor="Open" className="chapter__cta t-label">
        Read the case study <span aria-hidden="true">→</span>
      </TLink>
    </div>
  );
}

function WebChapter(props: Props) {
  const { chapter, project } = props;
  return (
    <div className="chapter__grid chapter__grid--web">
      <Copy {...props} />
      <div className="chapter__visual">
        <div className="chapter__frame">
          <div aria-hidden="true" className="chapter__chrome">
            <span />
            <span />
            <span />
          </div>
          <div className="chapter__screen">
            <Image
              src={project.screen}
              alt={`${project.name} — website`}
              fill
              sizes="(min-width: 768px) 62vw, 92vw"
              className="chapter__shot object-cover object-top"
            />
          </div>
        </div>
        {chapter.demo.type === "pipeline" && (
          <div className="chapter-demo pipeline">
            <p className="t-label chapter__muted">{chapter.demo.label}</p>
            <ol className="pipeline__steps">
              <span aria-hidden="true" className="pipeline__rail">
                <span />
              </span>
              {chapter.demo.steps.map((step, i) => (
                <li key={step} className="pipeline__step">
                  <span className="t-label pipeline__index">{pad(i + 1)}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <p className="pipeline__done t-label">
              <span aria-hidden="true" className="pipeline__dot" /> {chapter.demo.done}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function MobileChapter(props: Props) {
  const { chapter, project } = props;
  const demo = chapter.demo;
  return (
    <div className="chapter__grid chapter__grid--mobile">
      <div className="chapter__phone-wrap">
        <div className="chapter__phone">
          <Image
            src={project.screen}
            alt={`${project.name} — app screen`}
            fill
            sizes="(min-width: 768px) 22vw, 60vw"
            className="object-cover object-top"
          />
        </div>
      </div>

      {demo.type === "booking" && (
        <div className="chapter-demo booking">
          <p className="t-label chapter__muted">{demo.inputLabel}</p>
          <p className="booking__input">
            <span className="booking__input-text" data-text={demo.input}>
              {demo.input}
            </span>
          </p>
          <p className="booking__model t-label">
            <span>{demo.model}</span>
          </p>
          <div className="booking__card">
            <p className="booking__head t-label">{demo.card}</p>
            <dl>
              {demo.rows.map(([k, v]) => (
                <div key={k} className="booking__row t-label">
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="booking__footer t-label">
            <span aria-hidden="true" className="booking__dot" /> {demo.footer}
          </p>
        </div>
      )}

      <Copy {...props} />
    </div>
  );
}
