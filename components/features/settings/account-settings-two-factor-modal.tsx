"use client";

import type { UserInfo } from "@/services/types/api";
import { Modal } from "@/components/ui/modal";
import { ArrowLeft, CheckCircle2, Mail, ShieldAlert, ShieldCheck } from "lucide-react";
import type { TwoFactorModalMode } from "@/hooks/use-account-security";
import { useModalTwoFactor } from "@/hooks/use-modal-two-factor";

interface TwoFactorModalProps {
  open: boolean;
  mode: TwoFactorModalMode;
  onClose: () => void;
  user: UserInfo;
  onSuccess?: () => void | Promise<void>;
}

export function TwoFactorModal({
  open,
  mode,
  onClose,
  user,
  onSuccess,
}: TwoFactorModalProps) {
  const {
    step,
    setStep,
    codeDigits,
    setCodeDigits,
    error,
    setError,
    isLoading,
    inputRefs,
    handleClose,
    handleEnableTwoFactor,
    handleRequestDisableCode,
    verifyDisableCode,
    handleDigitInput,
    handleKeyDown,
  } = useModalTwoFactor({ open, mode, onClose, onSuccess });

  const isEnable = mode === "enable";

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={
        isEnable
          ? "Ativar autenticação em dois fatores"
          : "Desativar autenticação em dois fatores"
      }
      description={
        isEnable
          ? "Adicione uma camada extra de proteção ao seu login."
          : "Confirme sua identidade com um código enviado ao seu e-mail."
      }
      closeDisabled={isLoading}
    >
      <div className="space-y-5">
        {step === "confirm" && isEnable && (
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-lg border border-border-subtle bg-surface-card p-4">
              <ShieldCheck
                size={20}
                className="mt-0.5 shrink-0 text-accent-orange"
              />

              <div>
                <p className="text-sm font-medium text-text-strong">
                  Verificação em duas etapas por e-mail
                </p>

                <p className="mt-1 text-xs leading-relaxed text-text-muted">
                  Ao ativar o 2FA, sempre que você entrar na sua conta será
                  solicitado um código de 6 dígitos enviado para:
                </p>

                {user.email && (
                  <p className="mt-1.5 break-all text-sm font-medium text-accent-orange">
                    {user.email}
                  </p>
                )}
              </div>
            </div>

            {error && <p className="text-xs text-red-400">{error}</p>}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                disabled={isLoading}
                className="rounded-md border border-border-warm px-4 py-2.5 text-sm font-medium text-text-muted transition-colors hover:bg-surface-hover disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleEnableTwoFactor}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-md bg-accent-orange px-4 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-medium disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShieldCheck size={16} />
                {isLoading ? "Ativando..." : "Ativar 2FA"}
              </button>
            </div>
          </div>
        )}

        {step === "confirm" && !isEnable && (
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-lg border border-red-500/25 bg-red-500/10 p-4">
              <ShieldAlert
                size={20}
                className="mt-0.5 shrink-0 text-red-400"
              />

              <div>
                <p className="text-sm font-medium text-text-strong">
                  Confirmar desativação do 2FA
                </p>

                <p className="mt-1 text-xs leading-relaxed text-text-muted">
                  Sua conta ficará protegida apenas pela senha. Para continuar,
                  enviaremos um código de 6 dígitos para o seu e-mail:
                </p>

                {user.email && (
                  <p className="mt-1.5 break-all text-sm font-medium text-accent-orange">
                    {user.email}
                  </p>
                )}
              </div>
            </div>

            {error && <p className="text-xs text-red-400">{error}</p>}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                disabled={isLoading}
                className="rounded-md border border-border-warm px-4 py-2.5 text-sm font-medium text-text-muted transition-colors hover:bg-surface-hover disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleRequestDisableCode}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-md bg-accent-orange px-4 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-medium disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Mail size={16} />
                {isLoading ? "Enviando..." : "Enviar código"}
              </button>
            </div>
          </div>
        )}

        {step === "code" && (
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-lg border border-border-subtle bg-surface-card p-4">
              <ShieldCheck
                size={20}
                className="mt-0.5 shrink-0 text-accent-orange"
              />

              <div>
                <p className="text-sm font-medium text-text-strong">
                  Verificação de segurança
                </p>

                <p className="mt-1 text-xs text-text-muted">
                  Digite o código de 6 dígitos enviado para:
                </p>

                {user.email && (
                  <p className="mt-1 break-all text-sm font-medium text-accent-orange">
                    {user.email}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-center gap-2 sm:gap-3">
              {codeDigits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  aria-label={`Dígito ${index + 1} do código de verificação`}
                  maxLength={6}
                  value={digit}
                  disabled={isLoading}
                  onChange={(e) => handleDigitInput(e.target.value, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  onFocus={(e) => e.target.select()}
                  className={`
                    h-12 w-10 sm:h-14 sm:w-12
                    rounded-lg border
                    bg-surface-deep
                    text-center text-lg font-semibold
                    text-text-strong
                    outline-none transition-all duration-200
                    focus:border-accent-orange
                    focus:ring-2 focus:ring-accent-orange/20
                    ${error ? "border-red-500/60" : "border-border-warm"}
                    disabled:cursor-not-allowed disabled:opacity-50
                  `}
                />
              ))}
            </div>

            {error && (
              <p className="text-center text-xs text-red-400">{error}</p>
            )}

            {isLoading && (
              <p className="text-center text-xs text-text-muted">
                Verificando código...
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setStep("confirm");
                  setCodeDigits(Array(6).fill(""));
                  setError("");
                }}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm text-text-muted transition-colors hover:bg-surface-hover hover:text-text-strong disabled:opacity-50"
              >
                <ArrowLeft size={16} />
                Voltar
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRequestDisableCode}
                  disabled={isLoading}
                  className="rounded-md border border-border-warm px-3 py-2 text-xs font-medium text-text-muted transition-colors hover:bg-surface-hover hover:text-text-strong disabled:opacity-50"
                >
                  Reenviar código
                </button>

                <button
                  type="button"
                  onClick={() => verifyDisableCode(codeDigits.join(""))}
                  disabled={isLoading || !codeDigits.every((d) => d !== "")}
                  className="rounded-md bg-accent-orange px-4 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-medium disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLoading ? "Desativando..." : "Desativar 2FA"}
                </button>
              </div>
            </div>
          </div>
        )}

        {step === "done" && (
          <div className="space-y-5 py-3">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10">
                <CheckCircle2 size={32} className="text-emerald-400" />
              </div>

              <h3 className="text-lg font-semibold text-text-strong">
                {isEnable ? "2FA ativado!" : "2FA desativado!"}
              </h3>

              <p className="mt-2 text-sm text-text-muted">
                {isEnable
                  ? "Sua conta agora está protegida com autenticação em dois fatores."
                  : "A autenticação em dois fatores foi removida da sua conta."}
              </p>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-md bg-accent-orange px-4 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-medium"
            >
              Concluir
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
