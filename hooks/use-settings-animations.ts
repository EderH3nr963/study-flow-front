"use client";

import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";

export function useSettingsAnimations(rootRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // Animating the entrance of settings elements
      tl.from("[data-settings-header]", {
        y: 20,
        opacity: 0,
        duration: 0.6,
      })
      .from("[data-settings-tabs]", {
        y: 15,
        opacity: 0,
        duration: 0.5,
      }, "-=0.3")
      .from("[data-settings-content]", {
        y: 20,
        opacity: 0,
        duration: 0.6,
      }, "-=0.2");

    }, root);

    return () => ctx.revert();
  }, [rootRef]);
}