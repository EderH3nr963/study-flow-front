"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import gsap from "gsap";

interface UseCalendarAnimationsOptions {
  ready: boolean;
  loading: boolean;
  visibleMonthKey: string | null;
  selectedDayKey: string | null;
}

export function useCalendarAnimations(
  rootRef: RefObject<HTMLDivElement | null>,
  { ready, loading, visibleMonthKey, selectedDayKey }: UseCalendarAnimationsOptions,
) {
  const enteredRef = useRef(false);
  const prevMonthRef = useRef<string | null>(null);
  const prevDayRef = useRef<string | null>(null);
  const prevLoadingRef = useRef(true);

  useLayoutEffect(() => {
    if (!ready) return;
    if (typeof window === "undefined") return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      enteredRef.current = true;
      prevMonthRef.current = visibleMonthKey;
      prevDayRef.current = selectedDayKey;
      prevLoadingRef.current = loading;
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    const q = <T extends HTMLElement>(selector: string) =>
      root.querySelector<T>(selector);
    const qa = <T extends HTMLElement>(selector: string) =>
      Array.from(root.querySelectorAll<T>(selector));

    const ctx = gsap.context(() => {
      // First render with data available: staged entrance.
      if (!enteredRef.current) {
        enteredRef.current = true;
        prevMonthRef.current = visibleMonthKey;
        prevDayRef.current = selectedDayKey;
        prevLoadingRef.current = loading;

        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        const header = q("[data-cal-header]");
        if (header) tl.from(header, { y: 16, autoAlpha: 0, duration: 0.55 }, 0);

        const panels = qa("[data-cal-panel]");
        if (panels.length) {
          tl.from(
            panels,
            { y: 22, autoAlpha: 0, duration: 0.6, stagger: 0.1 },
            0.1,
          );
        }

        const cells = qa<HTMLElement>("[data-cal-cell]");
        if (cells.length) {
          tl.from(
            cells,
            {
              y: 10,
              autoAlpha: 0,
              duration: 0.4,
              stagger: {
                each: 0.025,
                from: "start",
              },
              ease: "power2.out",
              clearProps: "all",
            },
            0.32,
          );
        }
        
        const dayHeader = q("[data-day-header]");
        if (dayHeader) {
          tl.from(dayHeader, { y: 10, autoAlpha: 0, duration: 0.4 }, 0.46);
        }

        const progress = q("[data-day-progress-bar]");
        if (progress) {
          tl.from(
            progress,
            { scaleX: 0, transformOrigin: "left center", duration: 0.55 },
            0.48,
          );
        }

        const events = qa("[data-day-event]");
        if (events.length) {
          tl.from(
            events,
            { y: 12, autoAlpha: 0, duration: 0.42, stagger: 0.07 },
            0.54,
          );
        }
        return;
      }

      // Month change: month label and grid cells stagger in.
      if (visibleMonthKey && visibleMonthKey !== prevMonthRef.current) {
        prevMonthRef.current = visibleMonthKey;

        const label = q("[data-cal-month-label]");
        if (label) {
          gsap.fromTo(
            label,
            { y: 8, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.35, ease: "power2.out" },
          );
        }

        const cells = qa("[data-cal-cell]");
        if (cells.length) {
          gsap.fromTo(
            cells,
            { y: 8, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.3,
              ease: "power2.out",
              stagger: 0.006,
            },
          );
        }
      }

      // Day selection change: day header and event cards stagger in.
      if (selectedDayKey && selectedDayKey !== prevDayRef.current) {
        prevDayRef.current = selectedDayKey;

        const dayHeader = q("[data-day-header]");
        if (dayHeader) {
          gsap.fromTo(
            dayHeader,
            { y: 10, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.35, ease: "power2.out" },
          );
        }

        const events = qa("[data-day-event]");
        if (events.length) {
          gsap.fromTo(
            events,
            { y: 10, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.36,
              ease: "power2.out",
              stagger: 0.05,
            },
          );
        }
      }

      // Projection finished loading: fade event chips and day content in.
      if (prevLoadingRef.current && !loading) {
        const chips = qa("[data-cal-chip]");
        if (chips.length) {
          gsap.fromTo(
            chips,
            { autoAlpha: 0, x: -4 },
            {
              autoAlpha: 1,
              x: 0,
              duration: 0.3,
              ease: "power2.out",
              stagger: 0.006,
            },
          );
        }

        const dayHeader = q("[data-day-header]");
        if (dayHeader) {
          gsap.fromTo(
            dayHeader,
            { y: 8, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.32, ease: "power2.out" },
          );
        }

        const events = qa("[data-day-event]");
        if (events.length) {
          gsap.fromTo(
            events,
            { y: 10, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.34,
              ease: "power2.out",
              stagger: 0.05,
            },
          );
        }
      }

      prevLoadingRef.current = loading;
    }, root);

    return () => ctx.revert();
  }, [rootRef, ready, loading, visibleMonthKey, selectedDayKey]);
}