
import { useState, useEffect, useRef } from "react";
import { UserInfo } from "@/services/types/api";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Mail, ShieldCheck, CheckCircle2, ArrowLeft } from "lucide-react";
import useModalUpdateEmail from "@/hooks/use-modal-update-email";

export type EmailStep = "confirm" | "code" | "done";

interface EmailModalProps {
  open: boolean;
  onClose: () => void;
  user: UserInfo;
}

export function EmailModal({
  open,
  onClose,
  user
}: EmailModalProps) {

  const {
    handleClose,
    isLoading,
    emailStep,
    newEmail,
    setNewEmail,
    setFormError,
    currentPassword,
    setCurrentPassword,
    formError,
    handleStartEmailChange,
    codeDigits,
    inputRefs,
    handleDigitInput,
    handleKeyDown,
    codeError,
    handleDone,
    setCodeError,
    verifyCode,
    setEmailStep,
    setCodeDigits
  } = useModalUpdateEmail({ onClose, user, open });
 
  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Alterar e-mail"
      description="Atualize seu endereço de e-mail com segurança."
      closeDisabled={isLoading}
    >
      <div className="space-y-5">
        {/* ETAPA 1 */}
        {emailStep === "confirm" && (
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-lg border border-border-subtle bg-surface-card p-4">
              <Mail size={20} className="mt-0.5 shrink-0 text-accent-orange" />

              <div>
                <p className="text-sm font-medium text-text-strong">
                  Novo endereço de e-mail
                </p>

                <p className="mt-1 text-xs text-text-muted">
                  Enviaremos um código de verificação para confirmar que você
                  possui acesso ao endereço.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <Input
                label="Novo e-mail"
                type="email"
                value={newEmail}
                onChange={(e) => {
                  setNewEmail(e.target.value);
                  setFormError("");
                }}
                className="w-full rounded-xl border border-border-warm bg-surface-deep px-3.5 py-2.5 text-sm text-text-strong outline-none focus:border-accent-orange"
              />

              <Input
                label="Senha atual"
                type="password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  setFormError("");
                }}
                className="w-full rounded-xl border border-border-warm bg-surface-deep px-3.5 py-2.5 text-sm text-text-strong outline-none focus:border-accent-orange"
              />
            </div>

            {formError && <p className="text-xs text-red-400">{formError}</p>}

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
                onClick={handleStartEmailChange}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-md bg-accent-orange px-4 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-medium disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Mail size={16} />

                {isLoading ? "Enviando..." : "Enviar código"}
              </button>
            </div>
          </div>
        )}

        {/* ETAPA 2 */}
        {emailStep === "code" && (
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

                <p className="mt-1 break-all text-sm font-medium text-accent-orange">
                  {newEmail}
                </p>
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
                    ${codeError ? "border-red-500/60" : "border-border-warm"}
                    disabled:cursor-not-allowed disabled:opacity-50
                  `}
                />
              ))}
            </div>

            {codeError && (
              <p className="text-center text-xs text-red-400">{codeError}</p>
            )}

            {isLoading && (
              <p className="text-center text-xs text-text-muted">
                Verificando código...
              </p>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => {
                  setEmailStep("confirm");
                  setCodeDigits(Array(6).fill(""));
                  setCodeError("");
                }}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm text-text-muted transition-colors hover:bg-surface-hover hover:text-text-strong"
              >
                <ArrowLeft size={16} />
                Voltar
              </button>

              <button
                type="button"
                onClick={() => verifyCode(codeDigits.join(""))}
                disabled={isLoading || !codeDigits.every((d) => d !== "")}
                className="rounded-md bg-accent-orange px-4 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-medium disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? "Verificando..." : "Verificar código"}
              </button>
            </div>
          </div>
        )}

        {/* ETAPA 3 */}
        {emailStep === "done" && (
          <div className="space-y-5 py-3">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10">
                <CheckCircle2 size={32} className="text-emerald-400" />
              </div>

              <h3 className="text-lg font-semibold text-text-strong">
                E-mail atualizado!
              </h3>

              <p className="mt-2 text-sm text-text-muted">
                Seu endereço de e-mail foi alterado com sucesso.
              </p>

              <p className="mt-3 break-all text-sm font-medium text-accent-orange">
                {newEmail}
              </p>
            </div>

            <button
              type="button"
              onClick={handleDone}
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