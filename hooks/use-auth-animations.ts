"use client";

import { useEffect, useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function useAuthAnimations(rootRef: RefObject<HTMLElement | null>) {
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const q = <T extends HTMLElement>(selector: string) =>
      root.querySelector<T>(selector);
    const qa = <T extends HTMLElement>(selector: string) =>
      Array.from(root.querySelectorAll<T>(selector));

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Shell elements (left editorial panel + header)
        const brand = q("[data-auth-brand]");
        const eyebrow = q("[data-auth-eyebrow]");
        const title = q("[data-auth-title]");
        const desc = q("[data-auth-desc]");
        const highlights = qa("[data-auth-highlight]");
        const footer = q("[data-auth-footer]");
        const header = q("[data-auth-header]");
        const glows = qa("[data-auth-glow]");

        const hasShell =
          brand ||
          eyebrow ||
          title ||
          desc ||
          highlights.length > 0 ||
          footer ||
          header;

        if (hasShell) {
          const shellTl = gsap.timeline({ defaults: { ease: "power3.out" } });

          if (brand) {
            shellTl.from(brand, { y: -10, autoAlpha: 0, duration: 0.45 }, 0);
          }
          if (header) {
            shellTl.from(header, { y: -8, autoAlpha: 0, duration: 0.4 }, 0.05);
          }
          if (eyebrow) {
            shellTl.from(eyebrow, { y: 10, autoAlpha: 0, duration: 0.45 }, 0.08);
          }
          if (title) {
            shellTl.from(title, { y: 18, autoAlpha: 0, duration: 0.65 }, 0.14);
          }
          if (desc) {
            shellTl.from(desc, { y: 14, autoAlpha: 0, duration: 0.55 }, 0.24);
          }
          if (highlights.length > 0) {
            shellTl.from(
              highlights,
              {
                y: 14,
                autoAlpha: 0,
                duration: 0.5,
                stagger: 0.08,
                clearProps: "transform",
              },
              0.32,
            );
          }
          if (footer) {
            shellTl.from(footer, { autoAlpha: 0, duration: 0.45 }, 0.48);
          }
        }

        if (glows.length > 0) {
          gsap.to(glows, {
            opacity: 0.65,
            scale: 1.06,
            duration: 4,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            stagger: 0.8,
          });
        }

        // Form card elements (login / register pages)
        const card = q("[data-auth-card]");
        const accentLine = q("[data-auth-accent-line]");
        const cardHead = q("[data-auth-card-head]");
        const fields = qa("[data-auth-field]");


        if (card) {
          gsap.set(card, {
            y: 16,
            autoAlpha: 0,
            scale: 0.99,
          });

          const cardTl = gsap.timeline({
            defaults: {
              ease: "power3.out",
            },
          });

          cardTl.to(card, {
            y: 0,
            autoAlpha: 1,
            scale: 1,
            duration: 0.55,
            clearProps: "transform",
          });

          if (accentLine) {
            gsap.set(accentLine, {
              scaleX: 0,
              transformOrigin: "center",
            });

            cardTl.to(
              accentLine,
              {
                scaleX: 1,
                duration: 0.7,
                ease: "power2.out",
              },
              0.15,
            );
          }


          if (cardHead) {
            cardTl.fromTo(
              cardHead,
              {
                y: 12,
                autoAlpha: 0,
              },
              {
                y: 0,
                autoAlpha: 1,
                duration: 0.5,
                ease: "power3.out",
                clearProps: "opacity,visibility,transform",
              },
              0.1,
            );
          }



          if (fields.length > 0) {
            cardTl.fromTo(
              fields,
              {
                y: 14,
                autoAlpha: 0,
              },
              {
                y: 0,
                autoAlpha: 1,
                duration: 0.5,
                stagger: 0.08,
                ease: "power3.out",
                clearProps: "opacity,visibility,transform",
              },
              0.25,
            );
          }

        }

      });

      return () => mm.revert();
    }, root);

    return () => ctx.revert();
  }, [rootRef]);
}
