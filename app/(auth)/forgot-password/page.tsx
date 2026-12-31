"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
} from "lucide-react";
import { authService } from "@/services/auth";
import { useAuthAnimations } from "@/hooks/use-auth-animations";

function extractApiError(err: unknown, fallback: string): string {
  const errorData = (
    err as { response?: { data?: { message?: string; error?: string } } }
  ).response?.data;
  return errorData?.message || errorData?.error || fallback;
}

export default function ForgotPasswordPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  useAuthAnimations(rootRef);

  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await authService.forgotPassword({ email });
      setSubmitted(true);
    } catch (err) {
      setError(
        extractApiError(
          err,
          "Não foi possível enviar o link de redefinição. Tente novamente.",
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div ref={rootRef} className="w-full max-w-[400px]">
      <div
        data-auth-card
        className="relative overflow-hidden rounded-lg border border-border-subtle bg-surface-card p-6 sm:p-8"
      >
        <div
          data-auth-accent-line
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-orange/60 to-transparent"
        />

        {submitted ? (
          <div className="space-y-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 size={22} strokeWidth={1.8} aria-hidden="true" />
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent-orange">
                Recuperação
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-text-strong">
                Verifique seu e-mail
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                Se o e-mail{" "}
                <span className="break-all font-medium text-text-strong">
                  {email}
                </span>{" "}
                estiver cadastrado, enviamos um link para você redefinir sua
                senha. O link expira em 15 minutos.
              </p>
            </div>

            <div className="border-t border-border-subtle pt-5">
              <Link
                href="/login"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent-orange px-4 text-sm font-semibold text-on-accent transition-colors hover:bg-hover-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40"
              >
                <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
                Voltar para o login
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div data-auth-card-head className="mb-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent-orange">
                Recuperação
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-text-strong">
                Esqueci minha senha
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                Informe o e-mail da sua conta para receber o link de redefinição
                de senha.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="flex items-start gap-2.5 rounded-lg border border-red-500/25 bg-red-500/10 px-3.5 py-3 text-sm text-red-400"
                >
                  <AlertCircle
                    size={16}
                    strokeWidth={1.8}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="leading-snug">{error}</span>
                </div>
              )}

              <div data-auth-field className="space-y-1.5">
                <label
                  htmlFor="forgot-email"
                  className="block text-xs font-medium text-text-warm"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-soft"
                  />
                  <input
                    id="forgot-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="estudante@studyflow.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 w-full rounded-lg border border-border bg-surface-input pl-10 pr-4 text-sm text-text-main outline-none transition-colors placeholder:text-muted-soft hover:border-border-hover focus:border-accent-orange focus:ring-2 focus:ring-accent-orange/15"
                  />
                </div>
              </div>

              <div data-auth-field>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent-orange px-4 text-sm font-semibold text-on-accent transition-colors hover:bg-hover-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <Loader2
                        size={16}
                        strokeWidth={2}
                        className="animate-spin"
                        aria-hidden="true"
                      />
                      Enviando...
                    </>
                  ) : (
                    <>
                      Enviar link de redefinição
                      <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </form>

            <div
              data-auth-field
              className="mt-6 border-t border-border-subtle pt-5 text-center"
            >
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted transition-colors hover:text-text-main focus-visible:outline-none focus-visible:underline"
              >
                <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
                Voltar para o login
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
