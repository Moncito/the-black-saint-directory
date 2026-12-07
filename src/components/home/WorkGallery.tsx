"use client";

import { useRef } from "react";
import Image from "next/image";
import { getProject, projects, type Project } from "@/content/projects";
import { gsap } from "@/lib/gsap";
import { useScrollScene } from "@/lib/useScrollScene";
import { TLink } from "@/components/Transition";
import { Badge, SectionHead } from "@/components/ui";

/**
 * Pinned horizontal gallery. Vertical scroll drives the track sideways; the
 * cards lean with scroll velocity, and each screen is grayscale until it
 * reaches the centre (or is hovered), then turns to full colour.
 *
 * Each card is the raw screen in a browser or phone frame, with the words as
 * real text underneath — said once. The order is curated for the home page:
 * client work first, then our own products, then concepts. The project
 * numbers belong to the work index (they are printed on the plates), so the
 * gallery counts position instead: 03 / 08.
 *
 * Without motion it is a native, swipeable, snap-scrolling row.
 */
const ORDER = [
  "easyhire-va-solutions",
  "luwas-travel",
  "luwas-mobile",
  "roomify",
  "groove",
  "trabawho",
  "but-first-coffee",
  "feastables",
];

const featured = [
  ...ORDER.map(getProject).filter((p): p is Project => !!p),
  // Anything added to the content later still shows up, at the end.
  ...projects.filter((p) => !ORDER.includes(p.slug)),
];

const pad = (n: number) => String(n).padStart(2, "0");

/** One line for the card: the summary, or what we did. */
const teaser = (p: Project) =>
  p.summary ?? p.sections.find((s) => s.label === "What we did")?.text ?? p.sections[0]?.text;

export function WorkGallery() {
  const root = useRef<HTMLElement>(null);

  useScrollScene(root, (el) => {
    const track = el.querySelector<HTMLElement>(".gallery__track")!;
    const cards = gsap.utils.toArray<HTMLElement>(".gallery__card", el);
    const images = cards.map((c) => c.querySelector<HTMLElement>(".work-image"));
    const bar = el.querySelector<HTMLElement>(".gallery__bar span");
    const count = el.querySelector<HTMLElement>("[data-gallery-count]");
    const distance = () => Math.max(track.scrollWidth - window.innerWidth, 0);

    const media = gsap.utils.toArray<HTMLElement>(".gallery__media", el);
    const lean = gsap.quickTo(cards, "skewX", { duration: 0.9, ease: "power4.out" });
    const squash = gsap.quickTo(media, "scaleX", { duration: 0.9, ease: "power4.out" });

    const light = () => {
      const mid = window.innerWidth / 2;
      let nearest = 0;
      let best = Infinity;
      cards.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const off = Math.abs(r.left + r.width / 2 - mid);
        images[i]?.classList.toggle("is-live", off < r.width * 0.42);
        // The end card counts as the last project.
        if (images[i] && off < best) {
          best = off;
          nearest = i;
        }
      });
      if (count) count.textContent = pad(nearest + 1);
    };

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      // Read positions as the track actually moves, not where the scrub is headed.
      onUpdate: light,
      scrollTrigger: {
        trigger: el,
        start: "top top",
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 0.8,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const v = gsap.utils.clamp(-1, 1, self.getVelocity() / 2600);
          lean(v * -7);
          squash(1 + Math.abs(v) * 0.05);
          if (bar) bar.style.transform = `scaleX(${self.progress})`;
        },
        onRefresh: light,
      },
    });

    // Keyboard: a focused card off to the side is scrolled to the centre.
    // The track moves 1px for every 1px of page scroll, so the maths is direct.
    const onFocus = (e: FocusEvent) => {
      const card = (e.target as Element).closest<HTMLElement>(".gallery__card");
      const st = tween.scrollTrigger;
      if (!card || !st) return;
      const offset = card.offsetLeft - (window.innerWidth - card.offsetWidth) / 2;
      const top = st.start + gsap.utils.clamp(0, distance(), offset);
      window.scrollTo({ top, behavior: "instant" });
    };
    el.addEventListener("focusin", onFocus);
    return () => el.removeEventListener("focusin", onFocus);
  });

  return (
    <section ref={root} className="gallery" aria-label="Selected work">
      <div className="gutter">
        <SectionHead index="02" label="Selected work" />
      </div>
      <div className="gallery__viewport">
        <ul className="gallery__track">
          {featured.map((project) => {
            const mobile = project.kind === "mobile";
            const line = teaser(project);
            return (
              <li key={project.slug} className="gallery__card">
                <TLink
                  href={`/work/${project.slug}`}
                  shared
                  data-cursor="View"
                  className="group block"
                >
                  <div className="gallery__media">
                    <div className={mobile ? "gallery__phone" : "gallery__browser"}>
                      {!mobile && (
                        <div aria-hidden="true" className="gallery__chrome">
                          <span />
                          <span />
                          <span />
                        </div>
                      )}
                      <div className="gallery__screen">
                        <Image
                          src={project.screen}
                          alt={`${project.name} — ${mobile ? "app screen" : "website"}`}
                          fill
                          sizes={
                            mobile
                              ? "(min-width: 768px) 16vw, 30vw"
                              : "(min-width: 768px) 46vw, 72vw"
                          }
                          className="work-image object-cover object-top"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="gallery__caption">
                    <h3 className="t-h3">
                      {project.name}
                      {project.badge && <Badge>{project.badge}</Badge>}
                    </h3>
                    <p className="t-label mt-2 text-fog">{project.meta}</p>
                    {line && <p className="gallery__teaser t-body mt-3 text-fog">{line}</p>}
                  </div>
                </TLink>
              </li>
            );
          })}
          <li className="gallery__card gallery__card--end">
            <TLink href="/work" data-cursor="Open" className="gallery__end group">
              <span className="t-label text-fog">{pad(projects.length)} projects</span>
              <span className="gallery__end-title t-h2">
                See all work <span aria-hidden="true">→</span>
              </span>
            </TLink>
          </li>
        </ul>
      </div>
      <div className="gutter">
        <div aria-hidden="true" className="gallery__progress t-label text-fog">
          <span>
            <span data-gallery-count>01</span> / {pad(featured.length)}
          </span>
          <div className="gallery__bar">
            <span />
          </div>
        </div>
      </div>
    </section>
  );
}
