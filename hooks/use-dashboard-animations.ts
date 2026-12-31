"use client";

import { useLayoutEffect, useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function useDashboardAnimations(rootRef: RefObject<HTMLElement | null>) {
  useIso(() => {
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
          const { motionOk } = context.conditions as { motionOk: boolean };

          if (!motionOk) return;

          // Header / badges
          const head = q("[data-dash-head]");
          if (head) {
            gsap.from(head, { y: 16, autoAlpha: 0, duration: 0.6, ease: "power3.out" });
          }

          // KPIs stagger
          const kpis = q("[data-dash-kpis]");
          if (kpis) {
            const items = Array.from(kpis.children).filter(
              (el): el is HTMLElement => el instanceof HTMLElement,
            );
            gsap.from(items, {
              y: 22,
              autoAlpha: 0,
              duration: 0.55,
              ease: "power3.out",
              stagger: 0.09,
              scrollTrigger: {
                trigger: kpis,
                start: "top 85%",
                once: true,
              },
            });
          }

          // Section column wrappers
          qa("[data-dash-section]").forEach((section) => {
            const card =
              section.querySelector<HTMLElement>("section") ?? section;
            gsap.from(card, {
              y: 24,
              autoAlpha: 0,
              duration: 0.65,
              ease: "power3.out",
              scrollTrigger: {
                trigger: section,
                start: "top 82%",
                once: true,
              },
            });
          });

          // Subject progress rows + bars
          qa("[data-dash-subject]").forEach((row) => {
            const bar = row.querySelector("[data-dash-bar]");
            const targetWidth = bar
              ? (bar as HTMLElement).dataset.width
              : null;
            gsap.from(row, {
              y: 14,
              autoAlpha: 0,
              duration: 0.5,
              ease: "power3.out",
              scrollTrigger: {
                trigger: row,
                start: "top 86%",
                once: true,
              },
            });

            if (bar && targetWidth) {
              gsap.set(bar, { width: 0 });
              gsap.to(bar, {
                width: targetWidth,
                duration: 0.9,
                ease: "power2.out",
                delay: 0.15,
                scrollTrigger: {
                  trigger: row,
                  start: "top 86%",
                  once: true,
                },
              });
            }
          });

          // Recent sessions list items
          qa("[data-dash-session]").forEach((item) => {
            gsap.from(item, {
              y: 12,
              autoAlpha: 0,
              duration: 0.4,
              ease: "power3.out",
              scrollTrigger: {
                trigger: item,
                start: "top 85%",
                once: true,
              },
            });
          });

          // Empty states
          qa("[data-dash-empty]").forEach((el) => {
            gsap.from(el, {
              y: 10,
              autoAlpha: 0,
              duration: 0.5,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 85%",
                once: true,
              },
            });
          });
        },
      );

      return () => mm.revert();
    }, root);

    return () => ctx.revert();
  }, [rootRef]);
}