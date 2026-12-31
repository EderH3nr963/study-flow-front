"use client";

import { useEffect, useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function useLandingAnimations(rootRef: RefObject<HTMLElement | null>) {
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);

    const q = <T extends HTMLElement>(selector: string) =>
      root.querySelector<T>(selector);
    const qa = <T extends HTMLElement>(selector: string) =>
      Array.from(root.querySelectorAll<T>(selector));

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          motionOk: "(prefers-reduced-motion: no-preference)",
          finePointer: "(pointer: fine)",
        },
        (context) => {
          const { motionOk, finePointer } = context.conditions as {
            motionOk: boolean;
            finePointer: boolean;
          };

          if (!motionOk) return;

          // Navbar entrance
          const nav = q("[data-nav]");
          if (nav) {
            gsap.from(nav, {
              y: -40,
              autoAlpha: 0,
              duration: 0.6,
              ease: "power3.out",
            });
          }

          // Hero entrance timeline
          const tl = gsap.timeline({
            defaults: { ease: "power3.out" },
            delay: 0.05,
          });

          const badge = q("[data-hero-badge]");
          const title = q("[data-hero-title]");
          const desc = q("[data-hero-desc]");
          const cta = q("[data-hero-cta]");
          const stats = qa("[data-hero-stat]");
          const visual = q("[data-hero-visual]");
          const floatCards = qa("[data-float-card]");

          if (badge) tl.from(badge, { y: 14, autoAlpha: 0, duration: 0.5 }, 0);
          if (title) {
            tl.from(title, { y: 28, autoAlpha: 0, duration: 0.85 }, 0.08);
          }
          if (desc) {
            tl.from(desc, { y: 20, autoAlpha: 0, duration: 0.7 }, 0.2);
          }
          if (cta) {
            const items = Array.from(cta.children);

            if (items.length > 0) {
              tl.fromTo(
                items,
                {
                  y: 16,
                  autoAlpha: 0,
                },
                {
                  y: 0,
                  autoAlpha: 1,
                  duration: 0.55,
                  stagger: 0.08,
                  ease: "power3.out",
                },
                0.28,
              );
            }
          }
          if (stats.length > 0) {
            tl.from(
              stats,
              { y: 14, autoAlpha: 0, duration: 0.5, stagger: 0.07 },
              0.36,
            );
          }
          if (visual) {
            tl.from(
              visual,
              {
                y: 34,
                autoAlpha: 0,
                scale: 0.97,
                duration: 1,
                ease: "power3.out",
              },
              0.22,
            );
          }
          if (floatCards.length > 0) {
            tl.from(
              floatCards,
              {
                y: 12,
                autoAlpha: 0,
                scale: 0.92,
                duration: 0.5,
                stagger: 0.1,
              },
              0.68,
            );
          }

          // Scroll-triggered reveals
          qa("[data-reveal]").forEach((el) => {
            gsap.from(el, {
              y: 28,
              autoAlpha: 0,
              duration: 0.75,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 85%",
                once: true,
              },
            });
          });

          // Staggered groups
          qa("[data-stagger]").forEach((group) => {
            const items = Array.from(group.children).filter(
              (child): child is HTMLElement => child instanceof HTMLElement,
            );

            if (items.length === 0) return;

            gsap.fromTo(
              items,
              {
                y: 26,
                autoAlpha: 0,
              },
              {
                y: 0,
                autoAlpha: 1,
                duration: 0.3,
                ease: "power3.out",
                stagger: 0.08,
                scrollTrigger: {
                  trigger: group,
                  start: "top 85%",
                  once: true,
                },
              },
            );
          });


          // CTA glow breathing
          const glow = q("[data-cta-glow]");
          if (glow) {
            gsap.to(glow, {
              opacity: 0.55,
              scale: 1.08,
              duration: 3.2,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            });
          }

          // Hero visual subtle pointer tilt
          if (finePointer) {
            const tiltTarget = q("[data-hero-visual-inner]");
            const heroSection = q("[data-hero-section]");

            if (tiltTarget && heroSection) {
              gsap.set(tiltTarget, { transformPerspective: 900 });

              const rotX = gsap.quickTo(tiltTarget, "rotationX", {
                duration: 0.7,
                ease: "power3",
              });
              const rotY = gsap.quickTo(tiltTarget, "rotationY", {
                duration: 0.7,
                ease: "power3",
              });

              const onPointerMove = (event: PointerEvent) => {
                const rect = heroSection.getBoundingClientRect();
                const relX = (event.clientX - rect.left) / rect.width - 0.5;
                const relY = (event.clientY - rect.top) / rect.height - 0.5;
                rotY(relX * 5);
                rotX(-relY * 5);
              };

              const onPointerLeave = () => {
                rotX(0);
                rotY(0);
              };

              heroSection.addEventListener("pointermove", onPointerMove);
              heroSection.addEventListener("pointerleave", onPointerLeave);

              return () => {
                heroSection.removeEventListener("pointermove", onPointerMove);
                heroSection.removeEventListener("pointerleave", onPointerLeave);
              };
            }
          }

          ScrollTrigger.refresh();
        },
      );

      return () => mm.revert();
    }, root);

    return () => ctx.revert();
  }, [rootRef]);
}