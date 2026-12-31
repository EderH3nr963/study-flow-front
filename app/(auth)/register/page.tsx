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
  User,
} from "lucide-react";
import { PasswordStrengthIndicator } from "@/components/ui";
import { useRegister } from "@/hooks/use-register";
import { useAuthAnimations } from "@/hooks/use-auth-animations";

export default function RegisterPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  useAuthAnimations(rootRef);

  const {
    step,
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    toggleShowPassword,
    showConfirmPassword,
    toggleShowConfirmPassword,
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
    handleBackToForm,
  } = useRegister();

  return (
    <div ref={rootRef} className="w-full max-w-[420px]">
      <div
        data-auth-card
        className="relative overflow-hidden rounded-lg border border-border-subtle bg-surface-card p-6 sm:p-8"
      >
        <div
          data-auth-accent-line
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-orange/60 to-transparent"
        />

        {step === "form" && (
          <>
            <div data-auth-card-head className="mb-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent-orange">
                Cadastro
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-text-strong">
                Criar conta
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                Comece a organizar seu aprendizado hoje.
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
                  htmlFor="register-name"
                  className="block text-xs font-medium text-text-warm"
                >
                  Nome
                </label>
                <div className="relative">
                  <User
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-soft"
                  />
                  <input
                    id="register-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="Seu nome"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-11 w-full rounded-lg border border-border bg-surface-input pl-10 pr-4 text-sm text-text-main outline-none transition-colors placeholder:text-muted-soft hover:border-border-hover focus:border-accent-orange focus:ring-2 focus:ring-accent-orange/15"
                  />
                </div>
              </div>

              <div data-auth-field className="space-y-1.5">
                <label
                  htmlFor="register-email"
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
                    id="register-email"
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

              <div data-auth-field className="space-y-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="register-password"
                    className="block text-xs font-medium text-text-warm"
                  >
                    Senha
                  </label>
                  <div className="relative">
                    <Lock
                      size={16}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-soft"
                    />
                    <input
                      id="register-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-11 w-full rounded-lg border border-border bg-surface-input pl-10 pr-11 text-sm text-text-main outline-none transition-colors placeholder:text-muted-soft hover:border-border-hover focus:border-accent-orange focus:ring-2 focus:ring-accent-orange/15"
                    />
                    <button
                      type="button"
                      onClick={toggleShowPassword}
                      aria-label={
                        showPassword ? "Ocultar senha" : "Mostrar senha"
                      }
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
                <PasswordStrengthIndicator password={password} />
              </div>

              <div data-auth-field className="space-y-1.5">
                <label
                  htmlFor="register-confirm-password"
                  className="block text-xs font-medium text-text-warm"
                >
                  Confirmar senha
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-soft"
                  />
                  <input
                    id="register-confirm-password"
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
                    onClick={toggleShowConfirmPassword}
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
                      Enviando código...
                    </>
                  ) : (
                    <>
                      Cadastrar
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
                Já tem uma conta?{" "}
                <Link
                  href="/login"
                  className="font-medium text-accent-orange transition-colors hover:text-hover-orange focus-visible:outline-none focus-visible:underline"
                >
                  Entre agora
                </Link>
              </p>
            </div>
          </>
        )}

        {step === "verify" && (
          <>
            <div className="mb-7">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-surface-hover text-accent-orange">
                <ShieldCheck size={20} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent-orange">
                Verificação
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-text-strong">
                Confirme seu e-mail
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
                  O código expira em 10 minutos.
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
                    Finalizando...
                  </>
                ) : (
                  <>
                    Finalizar cadastro
                    <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between gap-2 border-t border-border-subtle pt-5">
              <button
                type="button"
                onClick={handleBackToForm}
                disabled={isLoading || isResending}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-text-muted transition-colors hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
                Voltar ao cadastro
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

        {step === "done" && (
          <div className="space-y-6 py-2 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 size={28} strokeWidth={1.8} aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent-orange">
                Concluído
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-text-strong">
                Conta criada!
              </h2>
              <p className="text-sm leading-relaxed text-text-muted">
                Seu e-mail{" "}
                <span className="break-all font-medium text-text-strong">
                  {email}
                </span>{" "}
                foi confirmado com sucesso.
              </p>
            </div>

            <Link
              href="/login"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent-orange px-4 text-sm font-semibold text-on-accent transition-colors hover:bg-hover-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card"
            >
              Ir para o login
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
