"use client";

import React, { useState, useEffect } from "react";
import gsap from "gsap";
import Link from "next/link";
import Image from "next/image";
import {
  Menu,
  X,
  CalendarDays,
  LayoutDashboard,
  Settings,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "@/components/layout/theme-provider";

export const Header = () => {
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  // GSAP animation functions - declared before useEffect that calls them
  function openMobileMenuAnimation() {
    const tl = gsap.timeline();

    // Animate overlay fade-in
    tl.to("[data-animate='opacity']", {
      opacity: 1,
      duration: 0.3,
    });

    // Animate sidebar header element
    tl.from(
      "[data-animate='header']",
      {
        opacity: 0,
        duration: 0.3,
      },
      "<",
    );

    // Animate sidebar links with stagger
    const links = document.querySelectorAll("[data-animate='link']");
    if (links.length > 0) {
      tl.to(
        links,
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.1,
          ease: "power3.out",
        },
        "-=0.2",
      );
    }

    return tl;
  }

  function closeMobileMenuAnimation() {
    const tl = gsap.timeline();

    // Animate sidebar links reverse
    const links = document.querySelectorAll("[data-animate='link']");
    if (links.length > 0) {
      tl.to(links, {
        opacity: 0,
        y: 20,
        duration: 0.2,
        stagger: -0.05,
        ease: "power3.in",
      });
    }

    // Animate overlay fade-out
    tl.to(
      "[data-animate='opacity']",
      {
        opacity: 0,
        duration: 0.2,
      },
      "-=0.1",
    );

    return tl;
  }

  // GSAP animations for mobile menu - triggered when toggleMobileMenu is called
  useEffect(() => {
    if (mobileMenuOpen) {
      openMobileMenuAnimation();
    } else {
      closeMobileMenuAnimation();
    }
  }, [mobileMenuOpen]);

  return (
    <header className="h-16 border-b border-border bg-surface flex items-center justify-between px-6 sm:px-8 sticky top-0 z-50">
      <div className="flex items-center gap-2 justify-between w-full md:w-auto">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Image
            src="/images/studyflow_logo.png"
            alt="StudyFlow Logo"
            width={36}
            height={36}
            className="object-contain"
          />
          <span className="text-text-main font-bold text-lg hidden sm:block xs:inline">
            StudyFlow
          </span>
        </Link>

        {/* Hamburger menu for mobile - simplified */}
        <button
          type="button"
          onClick={toggleMobileMenu}
          aria-label="Abrir menu"
          className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg bg-surface-secondary hover:bg-surface-secondary/80 transition-colors"
        >
          <Menu size={24} className="text-text-main" />
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <>
          {/* Overlay escurecido que fecha o menu ao clicar fora */}
          <div
            className="fixed inset-0 bg-black/40 z-[60] md:hidden transition-opacity duration-300"
            onClick={() => setMobileMenuOpen(false)}
            data-animate="opacity"
          />
          {/* Sidebar vertical */}
          <aside
            className="fixed top-0 left-0 h-full w-72 bg-surface border-r border-border z-[70] md:hidden flex flex-col p-6"
            data-animate="sidebar"
          >
            {/* Header do sidebar com logo e fechar */}
            <div
              className="flex items-center justify-between mb-8"
              data-animate="header"
            >
              <Link
                href="/dashboard"
                className="flex items-center gap-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Image
                  src="/images/studyflow_logo.png"
                  alt="StudyFlow Logo"
                  width={30}
                  height={30}
                />
                <span className="text-text-main font-bold text-lg">
                  StudyFlow
                </span>
              </Link>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg hover:bg-surface-secondary/20 hover:text-text-main transition-colors"
              >
                <X size={20} className="text-text-muted" />
              </button>
            </div>

            {/* Navegação do sidebar */}
            <nav className="flex flex-col gap-2">
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-text-secondary hover:text-text-main hover:bg-surface-secondary/20 transition-colors opacity-0 translate-y-4"
                data-animate="link"
              >
                <LayoutDashboard
                  size={20}
                  strokeWidth={1.8}
                  className="text-accent-orange"
                />
                <span className="font-medium">Dashboard</span>
              </Link>

              <Link
                href="/calendar"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-text-secondary hover:text-text-main hover:bg-surface-secondary/20 transition-colors opacity-0 translate-y-4"
                data-animate="link"
              >
                <CalendarDays size={20} strokeWidth={1.8} />
                <span className="font-medium">Calendário</span>
              </Link>

              <Link
                href="/settings"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-text-secondary hover:text-text-main hover:bg-surface-secondary/20 transition-colors opacity-0 translate-y-4"
                data-animate="link"
              >
                <Settings size={20} strokeWidth={1.8} />
                <span className="font-medium">Configurações</span>
              </Link>
            </nav>

            {/* Seção de tema no final do sidebar */}
            <div
              className="mt-auto pt-6 border-t border-border-subtle opacity-0 translate-y-4"
              data-animate="link"
            >
              <button
                type="button"
                onClick={toggleTheme}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-text-secondary hover:text-text-main hover:bg-surface-secondary/20 transition-colors"
              >
                {theme === "dark" ? (
                  <>
                    <Sun
                      size={20}
                      strokeWidth={1.8}
                      className="text-accent-orange"
                    />
                    <span className="font-medium">Tema Claro</span>
                  </>
                ) : (
                  <>
                    <Moon
                      size={20}
                      strokeWidth={1.8}
                      className="text-accent-orange"
                    />
                    <span className="font-medium">Tema Escuro</span>
                  </>
                )}
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Desktop Navigation - visible on md and up */}
      <div className="hidden md:flex md:flex-row items-center gap-2">
        <nav className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="group flex items-center gap-2 px-3 py-2 rounded-lg text-text-secondary hover:text-text-main hover:bg-surface-secondary transition-all duration-300"
          >
            <LayoutDashboard size={18} strokeWidth={1.8} />
            <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 ease-in-out group-hover:max-w-24 group-hover:opacity-100">
              Dashboard
            </span>
          </Link>

          <Link
            href="/calendar"
            className="group flex items-center gap-2 px-3 py-2 rounded-lg text-text-secondary hover:text-text-main hover:bg-surface-secondary transition-all duration-300"
          >
            <CalendarDays size={18} strokeWidth={1.8} />
            <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 ease-in-out group-hover:max-w-24 group-hover:opacity-100">
              Calendário
            </span>
          </Link>

          <Link
            href="/settings"
            className="group flex items-center gap-2 px-3 py-2 rounded-lg text-text-secondary hover:text-text-main hover:bg-surface-secondary transition-all duration-300"
          >
            <Settings size={18} strokeWidth={1.8} />
            <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 ease-in-out group-hover:max-w-32 group-hover:opacity-100">
              Configurações
            </span>
          </Link>
        </nav>

        {/* Theme button on desktop */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark"
                ? "Alternar para tema claro"
                : "Alternar para tema escuro"
            }
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-secondary hover:bg-surface-secondary/80 text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40 transition-colors"
          >
            {theme === "dark" ? (
              <Sun size={18} strokeWidth={1.8} />
            ) : (
              <Moon size={18} strokeWidth={1.8} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
