"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import { chapters, getChapter, type Chapter, type Demo } from "@/content/chapters";
import { getProject, projects, type Project } from "@/content/projects";
import { gsap } from "@/lib/gsap";
import { useScrollScene } from "@/lib/useScrollScene";
import { TLink } from "@/components/Transition";
import { Badge, SectionHead } from "@/components/ui";
import { instrumentSerif } from "./chapterFonts";

/**
 * Selected work as chapters.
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

    mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, (context) => {
      const { desktop } = context.conditions as { desktop: boolean };

      blocks.forEach((block, index) => {
        const stage = block.querySelector<HTMLElement>(".chapter__stage")!;
        const next = blocks[index + 1];
        // Desktop: scrub across the pinned length, finishing before the next
        // chapter starts to cover this one. Phones: as it passes.
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: desktop
            ? {
                trigger: block,
                start: "top top",
                end: () => `+=${block.offsetHeight - window.innerHeight * (next ? 2 : 1)}`,
                scrub: 0.6,
              }
            : {
                trigger: stage,
                start: "top 75%",
                end: "bottom 60%",
                scrub: 0.6,
              },
        });
        buildChapter(tl, stage);

        // The chapter underneath sinks back as the next one covers it.
        if (desktop && next) {
          gsap.to(stage, {
            scale: 0.92,
            filter: "brightness(0.35)",
            ease: "none",
            scrollTrigger: {
              trigger: next,
              start: "top bottom",
              end: "top top",
              scrub: true,
            },
          });
        }
      });
    });
    return () => mm.revert();
  });

  return (
    <section ref={root} className="chapters" aria-label="Selected work">
      <div className="gutter">
        <SectionHead index="02" label="Selected work" />
      </div>

      {items.map(({ chapter, project }, i) => {
        const props = {
          chapter,
          project,
          count: `${pad(i + 1)} / ${pad(items.length)}`,
        };
        return (
          <div
            key={project.slug}
            className="chapter"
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
              {project.kind === "mobile" ? <MobileChapter {...props} /> : <WebChapter {...props} />}
            </article>
          </div>
        );
      })}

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

/**
 * The same chapter inside a case study: the screen and its live demo, in the
 * project's colours, playing once as it scrolls through. No pinning — the
 * case study around it already tells the story.
 */
export function CaseChapter({ slug }: { slug: string }) {
  const root = useRef<HTMLElement>(null);
  const chapter = getChapter(slug);
  const project = getProject(slug);

  useScrollScene(root, (el) => {
    const stage = el.querySelector<HTMLElement>(".chapter__stage");
    if (!stage) return;
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: stage,
        start: "top 75%",
        end: "top 10%",
        scrub: 0.6,
      },
    });
    buildChapter(tl, stage);
  });

  if (!chapter || !project) return null;
  const props: Props = { chapter, project, count: "", variant: "case" };
  return (
    <section
      ref={root}
      className="chapter chapter--case"
      aria-label={`${project.name}, working`}
      style={
        chapter.theme
          ? ({
              "--ch-bg": chapter.theme.bg,
              "--ch-ink": chapter.theme.ink,
              "--ch-accent": chapter.theme.accent,
            } as CSSProperties)
          : undefined
      }
    >
      <article className="chapter__stage" data-themed={chapter.theme ? "" : undefined}>
        <div className="w-full">
          <p className="gutter t-label chapter__muted mb-10">See it work — {chapter.kind}</p>
          {project.kind === "mobile" ? <MobileChapter {...props} /> : <WebChapter {...props} />}
        </div>
      </article>
    </section>
  );
}

/* ---------- animation ---------- */

function buildChapter(tl: gsap.core.Timeline, stage: HTMLElement) {
  const q = gsap.utils.selector(stage);
  const has = (sel: string) => q(sel).length > 0;

  // The screen arrives.
  if (has(".chapter__frame")) tl.from(q(".chapter__frame"), { xPercent: 18, duration: 0.3 }, 0);
  if (has(".chapter__shot"))
    tl.fromTo(q(".chapter__shot"), { scale: 1.12 }, { scale: 1, duration: 0.6 }, 0);
  if (has(".chapter__phone"))
    tl.from(q(".chapter__phone"), { yPercent: 14, rotate: 2, duration: 0.4 }, 0);

  // Rebuilt EasyHire hero: the serif line writes in, the rule draws, the paths open.
  if (has(".eh")) {
    tl.fromTo(
      q(".eh-serif"),
      { clipPath: "inset(0 100% 0 0)" },
      { clipPath: "inset(0 0% 0 0)", duration: 0.2 },
      0.05,
    );
    tl.from(q(".eh-rule"), { scaleX: 0, duration: 0.15 }, 0.15);
    tl.from(q(".eh-col"), { opacity: 0, y: 14, duration: 0.1, stagger: 0.04 }, 0.24);
  }

  // Rebuilt Luwas hero: the headline rises over the hills, then the search.
  if (has(".lw")) {
    tl.from(q(".lw-word"), { yPercent: 60, opacity: 0, duration: 0.08, stagger: 0.03 }, 0.04);
    tl.from(q(".lw-sub"), { opacity: 0, y: 10, duration: 0.08 }, 0.2);
    tl.from(q(".lw-search"), { opacity: 0, y: 16, scale: 0.96, duration: 0.1 }, 0.24);
  }

  // EasyHire: the role moves through the check, step by step.
  if (has(".verify")) {
    tl.from(q(".verify"), { opacity: 0, y: 24, duration: 0.1 }, 0.3);
    q(".verify__step").forEach((step, i) => {
      tl.fromTo(step, { opacity: 0.3 }, { opacity: 1, duration: 0.06 }, 0.4 + i * 0.1);
      tl.from(
        step.querySelector(".verify__pill"),
        { scale: 0.5, opacity: 0, duration: 0.06 },
        0.4 + i * 0.1,
      );
    });
  }

  // Luwas: places come in, then explore → plan → travel.
  if (has(".dest")) {
    tl.from(q(".dest"), { opacity: 0, y: 24, duration: 0.1 }, 0.25);
    tl.from(q(".dest__place"), { opacity: 0, x: 24, duration: 0.08, stagger: 0.08 }, 0.32);
    tl.fromTo(
      q(".dest__flow li"),
      { opacity: 0.3 },
      { opacity: 1, duration: 0.05, stagger: 0.08 },
      0.6,
    );
  }

  // TrabaWHO: the Taglish types in, then the card fills row by row.
  // Letters are revealed, never rewritten: React owns this text.
  const chars = q(".booking__char");
  if (chars.length) {
    tl.from(chars, { opacity: 0, duration: 0.001, stagger: 0.25 / chars.length }, 0.05);
    tl.from(q(".booking__model"), { opacity: 0, duration: 0.06 }, 0.32);
    tl.from(q(".booking__head"), { opacity: 0, y: 10, duration: 0.08 }, 0.38);
    tl.from(q(".booking__row"), { opacity: 0, x: -14, duration: 0.07, stagger: 0.07 }, 0.46);
    tl.from(q(".booking__footer"), { opacity: 0, duration: 0.06 }, 0.76);
  }

  // Groove: sixteen weeks fill in, oldest first, then the streaks.
  if (has(".habits")) {
    tl.from(q(".habits__cell"), { opacity: 0, scale: 0.4, duration: 0.02, stagger: 0.0045 }, 0.1);
    tl.from(q(".habits__row"), { opacity: 0, y: 10, duration: 0.06, stagger: 0.06 }, 0.62);
  }

  // Hold the finished state for the rest of the pinned length.
  tl.to({}, { duration: 0.2 });
}

/* ---------- chapters ---------- */

type Props = {
  chapter: Chapter;
  project: Project;
  count: string;
  /** "case": inside a case study, which already has the name and the words. */
  variant?: "home" | "case";
};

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
    <div
      className={`chapter__grid chapter__grid--web${props.variant === "case" ? " chapter__grid--case" : ""}`}
    >
      {props.variant !== "case" && <Copy {...props} />}
      <div className="chapter__visual">
        <div className="chapter__frame">
          <div aria-hidden="true" className="chapter__chrome">
            <span />
            <span />
            <span />
          </div>
          <div className="chapter__screen">
            {chapter.rebuilt === "easyhire" ? (
              <EasyHireScreen />
            ) : chapter.rebuilt === "luwas" ? (
              <LuwasScreen />
            ) : (
              <Image
                src={project.screen}
                alt={`${project.name} — website`}
                fill
                sizes="(min-width: 768px) 62vw, 92vw"
                className="chapter__shot object-cover object-top"
              />
            )}
          </div>
        </div>
        <DemoView demo={chapter.demo} />
      </div>
    </div>
  );
}

function MobileChapter(props: Props) {
  const { chapter, project } = props;
  return (
    <div
      className={`chapter__grid chapter__grid--mobile${props.variant === "case" ? " chapter__grid--case" : ""}`}
    >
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
      <DemoView demo={chapter.demo} />
      {props.variant === "case" ? (
        chapter.note && <p className="t-label chapter__note self-center">{chapter.note}</p>
      ) : (
        <Copy {...props} />
      )}
    </div>
  );
}

/* ---------- demos ---------- */

function DemoView({ demo }: { demo: Demo }) {
  switch (demo.type) {
    case "verification":
      return (
        <div className="chapter-demo verify">
          <p className="verify__role">{demo.role}</p>
          <p className="verify__title">{demo.title}</p>
          <ol>
            {demo.steps.map((s, i) => (
              <li key={s.title} className="verify__step">
                <span className="verify__pill" data-status={s.status}>
                  {s.status === "Done" ? s.status : `${pad(i + 1)} · ${s.status}`}
                </span>
                <span>
                  <span className="verify__step-title">{s.title}</span>
                  <span className="verify__step-detail">{s.detail}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      );

    case "destinations":
      return (
        <div className="chapter-demo dest">
          <p className="t-label chapter__muted">{demo.label}</p>
          <ul className="dest__places">
            {demo.places.map((p) => (
              <li key={p.name} className="dest__place">
                <span>
                  <span className="dest__name">{p.name}</span>
                  <span className="t-label dest__where">{p.where}</span>
                </span>
                {p.tag && <span className="t-label dest__tag">{p.tag}</span>}
              </li>
            ))}
          </ul>
          <ol className="dest__flow t-label">
            {demo.flow.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ol>
        </div>
      );

    case "booking":
      return (
        <div className="chapter-demo booking">
          <p className="t-label chapter__muted">{demo.inputLabel}</p>
          <p className="booking__input" aria-label={demo.input}>
            {Array.from(demo.input).map((c, i) => (
              <span key={i} aria-hidden="true" className="booking__char">
                {c}
              </span>
            ))}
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
      );

    case "grid":
      return (
        <div className="chapter-demo habits">
          <p className="t-label chapter__muted">{demo.label}</p>
          <div aria-hidden="true" className="habits__grid">
            {LOG.map((level, i) => (
              <span key={i} className="habits__cell" data-level={level} />
            ))}
          </div>
          <dl>
            {demo.habits.map((h) => (
              <div key={h.name} className="habits__row t-label">
                <dt>{h.name}</dt>
                <dd>{h.streak}</dd>
              </div>
            ))}
          </dl>
        </div>
      );
  }
}

/**
 * Sixteen weeks of a habit log (7 × 16), as an illustration of the grid:
 * steady, with the most recent weeks the busiest. Fixed, so server and client
 * render the same thing.
 */
const LOG = Array.from({ length: 7 * 16 }, (_, i) => {
  const week = Math.floor(i / 7);
  const n = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  const r = n - Math.floor(n);
  const busy = r + week / 40;
  return busy > 0.92 ? 3 : busy > 0.62 ? 2 : busy > 0.34 ? 1 : 0;
});

/* ---------- EasyHire, rebuilt ---------- */

/**
 * The EasyHire home hero rebuilt in HTML from the live site (easyhireva.com):
 * same words, colours and type. Sharp at any size, and it can move.
 */
export function EasyHireScreen() {
  return (
    <div
      className="eh"
      role="img"
      aria-label="EasyHire home page: Find the right opportunity. Find the right hire."
    >
      <div className="eh-nav">
        <span className="eh-brand">
          <span aria-hidden="true" className="eh-mark" />
          EasyHire
        </span>
        <span className="eh-links">
          <span>For employers</span>
          <span>For VAs</span>
          <span>Pricing</span>
          <span>Safety</span>
        </span>
        <span className="eh-actions">
          <span>Log in</span>
          <span className="eh-btn eh-btn--green">Get started</span>
        </span>
      </div>
      <div className="eh-labels">
        <span>Recruitment, verified on both sides</span>
        <span>Every employer checked by a person</span>
      </div>
      <p className="eh-h1">
        Find the right
        <br />
        opportunity.
      </p>
      <p className={`eh-serif ${instrumentSerif.className}`}>Find the right hire.</p>
      <div className="eh-rule">
        <span />
      </div>
      <div className="eh-cols">
        <div className="eh-col">
          <span className="eh-kicker eh-kicker--amber">For virtual assistants</span>
          <span className="eh-copy">
            Roles from employers our team has checked. Free to join, free to apply, always.
          </span>
          <span className="eh-btn eh-btn--amber">I&apos;m looking for work →</span>
        </div>
        <div className="eh-col eh-col--right">
          <span className="eh-kicker eh-kicker--green">For employers</span>
          <span className="eh-copy">
            Skilled Filipino VAs, ready to interview. Start on the free plan.
          </span>
          <span className="eh-btn eh-btn--green">I&apos;m hiring →</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Luwas, rebuilt ---------- */

/**
 * The Luwas Travel home hero rebuilt from the live site
 * (luwas-travel-app.vercel.app): its own photo, words and type.
 */
export function LuwasScreen() {
  return (
    <div
      className="lw"
      role="img"
      aria-label="Luwas Travel home page: Your next great escape starts here."
    >
      <Image
        src="/work/luwas/hero.jpg"
        alt=""
        fill
        sizes="(min-width: 768px) 62vw, 92vw"
        className="chapter__shot lw-photo object-cover"
      />
      <div className="lw-nav">
        <span className="lw-brand">LUWAS</span>
        <span className="lw-links">
          <span className="lw-active">Home</span>
          <span>Itineraries</span>
          <span>Promo!</span>
          <span>Destinations</span>
          <span>Travel history</span>
        </span>
        <span className="lw-login">Login</span>
      </div>
      <div className="lw-hero">
        <p className="lw-h1">
          {["Your", "Next", "Great"].map((w) => (
            <span key={w} className="lw-word">
              {w}{" "}
            </span>
          ))}
          <span className="lw-word lw-escape">Escape</span>
        </p>
        <p className="lw-h2">
          <span className="lw-word">Starts </span>
          <span className="lw-word">Here</span>
        </p>
        <p className="lw-sub">
          From hidden beaches to mountain retreats. Explore breathtaking destinations across the
          Philippines.
        </p>
        <div className="lw-search">
          <span className="lw-field">
            <span aria-hidden="true" className="lw-pin" />
            Where do you want to go?
          </span>
          <span className="lw-go">Search</span>
        </div>
      </div>
    </div>
  );
}
