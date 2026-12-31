"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  RotateCw,
  ShieldCheck,
} from "lucide-react";
import { useLogin } from "@/hooks/use-login";
import { useAuthAnimations } from "@/hooks/use-auth-animations";

export default function LoginPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  useAuthAnimations(rootRef);

  const {
    step,
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    toggleShowPassword,
    codeDigits,
    inputRefs,
    isCodeComplete,
    isLoading,
    isResending,
    resendSuccess,
    error,
    handleSubmit,
    handleDigitInput,
    handleDigitPaste,
    handleDigitKeyDown,
    handleVerifySubmit,
    handleResendCode,
    handleBackToCredentials,
  } = useLogin();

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

        {step === "credentials" ? (
          <>
            <div data-auth-card-head className="mb-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent-orange">
                Acesso
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-text-strong">
                Acessar StudyFlow
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                Continue de onde parou em seus estudos.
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
                  htmlFor="login-email"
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
                    id="login-email"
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

              <div data-auth-field className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-medium text-text-warm"
                  >
                    Senha
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-accent-orange transition-colors hover:text-hover-orange focus-visible:outline-none focus-visible:underline"
                  >
                    Esqueci minha senha
                  </Link>
                </div>
                <div className="relative">
                  <Lock
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-soft"
                  />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 w-full rounded-lg border border-border bg-surface-input pl-10 pr-11 text-sm text-text-main outline-none transition-colors placeholder:text-muted-soft hover:border-border-hover focus:border-accent-orange focus:ring-2 focus:ring-accent-orange/15"
                  />
                  <button
                    type="button"
                    onClick={toggleShowPassword}
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-soft transition-colors hover:text-text-main focus-visible:text-accent-orange focus-visible:outline-none"
                  >
                    {showPassword ? (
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
                      Entrando...
                    </>
                  ) : (
                    <>
                      Entrar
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
              <p className="text-sm text-text-muted">
                Não tem uma conta?{" "}
                <Link
                  href="/register"
                  className="font-medium text-accent-orange transition-colors hover:text-hover-orange focus-visible:outline-none focus-visible:underline"
                >
                  Cadastre-se
                </Link>
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="mb-7">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-surface-hover text-accent-orange">
                <ShieldCheck size={20} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent-orange">
                Verificação
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-text-strong">
                Código de verificação
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                Enviamos um código de 6 dígitos para{" "}
                <span className="break-all font-medium text-text-strong">
                  {email}
                </span>
                .
              </p>
            </div>

            <form onSubmit={handleVerifySubmit} className="space-y-5">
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

              {resendSuccess && !error && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex items-start gap-2.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-3 text-sm text-emerald-400"
                >
                  <CheckCircle2
                    size={16}
                    strokeWidth={1.8}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="leading-snug">
                    Novo código enviado para o seu e-mail.
                  </span>
                </div>
              )}

              <fieldset className="space-y-2.5" disabled={isLoading}>
                <legend className="text-xs font-medium text-text-warm">
                  Digite o código
                </legend>
                <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
                  {codeDigits.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        inputRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete={index === 0 ? "one-time-code" : "off"}
                      maxLength={6}
                      aria-label={`Dígito ${index + 1} de 6`}
                      value={digit}
                      onChange={(e) => handleDigitInput(e.target.value, index)}
                      onPaste={handleDigitPaste}
                      onKeyDown={(e) => handleDigitKeyDown(e, index)}
                      onFocus={(e) => e.target.select()}
                      className={`h-12 w-full rounded-lg border bg-surface-input text-center text-lg font-semibold tabular-nums text-text-strong outline-none transition-colors hover:border-border-hover focus:border-accent-orange focus:ring-2 focus:ring-accent-orange/15 disabled:cursor-not-allowed disabled:opacity-60 sm:h-13 ${
                        error
                          ? "border-red-500/60"
                          : digit
                            ? "border-accent-orange/50"
                            : "border-border"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-muted-soft">
                  O código expira em 5 minutos.
                </p>
              </fieldset>

              <button
                type="submit"
                disabled={isLoading || !isCodeComplete}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent-orange px-4 text-sm font-semibold text-on-accent transition-colors hover:bg-hover-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <Loader2
                      size={16}
                      strokeWidth={2}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    Verificando...
                  </>
                ) : (
                  <>
                    Verificar código
                    <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between gap-2 border-t border-border-subtle pt-5">
              <button
                type="button"
                onClick={handleBackToCredentials}
                disabled={isLoading || isResending}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-text-muted transition-colors hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
                Voltar ao login
              </button>

              <button
                type="button"
                onClick={handleResendCode}
                disabled={isLoading || isResending}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-accent-orange transition-colors hover:text-hover-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isResending ? (
                  <Loader2
                    size={13}
                    strokeWidth={2}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <RotateCw size={13} strokeWidth={1.8} aria-hidden="true" />
                )}
                {isResending ? "Reenviando..." : "Reenviar código"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
