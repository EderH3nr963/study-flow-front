"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
} from "lucide-react";
import { authService } from "@/services/auth";
import { PasswordStrengthIndicator } from "@/components/ui/password-strength";
import { useAuthAnimations } from "@/hooks/use-auth-animations";

function extractTokenFromHash(): string {
  if (typeof window === "undefined") return "";
  const hash = window.location.hash;
  if (!hash) return "";
  const params = new URLSearchParams(
    hash.startsWith("#") ? hash.slice(1) : hash,
  );
  return params.get("token")?.trim() ?? "";
}

function extractApiError(err: unknown, fallback: string): string {
  const errorData = (
    err as {
      response?: {
        data?: {
          message?: string;
          error?: string;
          errors?: Record<string, string[]>;
        };
      };
    }
  ).response?.data;

  if (errorData?.errors) {
    const firstKey = Object.keys(errorData.errors)[0];
    const firstMessage = firstKey ? errorData.errors[firstKey]?.[0] : undefined;
    if (firstMessage) return firstMessage;
  }

  return errorData?.message || errorData?.error || fallback;
}

export default function ResetPasswordPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const tokenRef = useRef("");
  useAuthAnimations(rootRef);

  const [token, setToken] = useState<string>("");
  const [tokenChecked, setTokenChecked] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hashToken = tokenRef.current || extractTokenFromHash();

    tokenRef.current = hashToken;

    setToken(hashToken);
    setTokenChecked(true);

    if (hashToken) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError("Token de redefinição ausente ou inválido.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      await authService.resetPassword({
        token,
        newPassword,
        confirmPassword,
      });
      setSuccess(true);
    } catch (err) {
      setError(
        extractApiError(
          err,
          "Não foi possível redefinir a senha. Solicite um novo link.",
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

        {success ? (
          <div className="space-y-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 size={22} strokeWidth={1.8} aria-hidden="true" />
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent-orange">
                Concluído
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-text-strong">
                Senha redefinida
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                Sua senha foi alterada com sucesso. Você já pode acessar sua
                conta com a nova senha.
              </p>
            </div>

            <div className="border-t border-border-subtle pt-5">
              <Link
                href="/login"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent-orange px-4 text-sm font-semibold text-on-accent transition-colors hover:bg-hover-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40"
              >
                Ir para o login
                <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : tokenChecked && !token ? (
          <div className="space-y-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-red-500/25 bg-red-500/10 text-red-400">
              <AlertCircle size={22} strokeWidth={1.8} aria-hidden="true" />
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent-orange">
                Link inválido
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-text-strong">
                Token não encontrado
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                O link de redefinição está incompleto ou expirado. Solicite um
                novo link para continuar.
              </p>
            </div>

            <div className="space-y-3 border-t border-border-subtle pt-5">
              <Link
                href="/forgot-password"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent-orange px-4 text-sm font-semibold text-on-accent transition-colors hover:bg-hover-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40"
              >
                Solicitar novo link
                <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
              </Link>

              <Link
                href="/login"
                className="inline-flex w-full items-center justify-center gap-1.5 py-1.5 text-sm font-medium text-text-muted transition-colors hover:text-text-main"
              >
                <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
                Voltar para o login
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div data-auth-card-head className="mb-7">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-surface-hover text-accent-orange">
                <KeyRound size={20} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent-orange">
                Nova senha
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-text-strong">
                Redefinir senha
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                Crie uma nova senha forte para proteger sua conta.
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
                  htmlFor="reset-new-password"
                  className="block text-xs font-medium text-text-warm"
                >
                  Nova senha
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-soft"
                  />
                  <input
                    id="reset-new-password"
                    name="newPassword"
                    type={showNewPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="h-11 w-full rounded-lg border border-border bg-surface-input pl-10 pr-11 text-sm text-text-main outline-none transition-colors placeholder:text-muted-soft hover:border-border-hover focus:border-accent-orange focus:ring-2 focus:ring-accent-orange/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={
                      showNewPassword
                        ? "Ocultar nova senha"
                        : "Mostrar nova senha"
                    }
                    aria-pressed={showNewPassword}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-soft transition-colors hover:text-text-main focus-visible:text-accent-orange focus-visible:outline-none"
                  >
                    {showNewPassword ? (
                      <EyeOff size={17} strokeWidth={1.8} aria-hidden="true" />
                    ) : (
                      <Eye size={17} strokeWidth={1.8} aria-hidden="true" />
                    )}
                  </button>
                </div>
                <PasswordStrengthIndicator
                  password={newPassword}
                  className="pt-1"
                />
              </div>

              <div data-auth-field className="space-y-1.5">
                <label
                  htmlFor="reset-confirm-password"
                  className="block text-xs font-medium text-text-warm"
                >
                  Confirmar nova senha
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-soft"
                  />
                  <input
                    id="reset-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="h-11 w-full rounded-lg border border-border bg-surface-input pl-10 pr-11 text-sm text-text-main outline-none transition-colors placeholder:text-muted-soft hover:border-border-hover focus:border-accent-orange focus:ring-2 focus:ring-accent-orange/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword
                        ? "Ocultar confirmação de senha"
                        : "Mostrar confirmação de senha"
                    }
                    aria-pressed={showConfirmPassword}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-soft transition-colors hover:text-text-main focus-visible:text-accent-orange focus-visible:outline-none"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={17} strokeWidth={1.8} aria-hidden="true" />
                    ) : (
                      <Eye size={17} strokeWidth={1.8} aria-hidden="true" />
                    )}
                  </button>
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
                      Redefinindo...
                    </>
                  ) : (
                    <>
                      Redefinir senha
                      <ArrowRight
                        size={16}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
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
