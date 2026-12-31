"use client";

import { AuthSession } from "@/services/types/api";
import { Section } from "./section";
import {
  UserRound,
  Pencil,
  LockKeyhole,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  ChevronRight,
  Monitor,
  Smartphone,
  Tablet,
  Globe,
  Cpu,
  Clock,
} from "lucide-react";

import { NameModal } from "./account-settings-name-modal";
import { PasswordModal } from "./account-settings-password-modal";
import { EmailModal } from "./account-settings-email-modal";
import { TwoFactorModal } from "./account-settings-two-factor-modal";
import { useAccount } from "@/hooks/use-account";
import { useAccountSecurity } from "@/hooks/use-account-security";

export function AccountSettingsTab() {
  const {
    editingPassword,
    setEditingPassword,
    handlePasswordSave,
    twoFactorModalOpen,
    setTwoFactorModalOpen,
    twoFactorMode,
    openTwoFactorModal,
  } = useAccountSecurity();

  const {
    user,
    loadingUser,
    sessions,
    loadingSessions,
    revokingSessionId,

    editingName,
    setEditingName,
    editingEmail,
    setEditingEmail,

    handleNameSave,
    handleEmailClose,
    handleLogout,
    handleLogoutAll,
    handleRevokeSession,
    refreshUser,
  } = useAccount();

  const formattedCreatedAt = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <div className="space-y-8">
      {/* Modais */}
      <NameModal
        open={editingName}
        onClose={() => setEditingName(false)}
        user={user}
        onSave={handleNameSave}
      />

      <EmailModal
        open={editingEmail}
        onClose={handleEmailClose}
        user={user}
      />

      <PasswordModal
        open={editingPassword}
        onClose={() => setEditingPassword(false)}
        user={user}
        onSavePassword={handlePasswordSave}
      />

      <TwoFactorModal
        open={twoFactorModalOpen}
        mode={twoFactorMode}
        onClose={() => setTwoFactorModalOpen(false)}
        user={user}
        onSuccess={refreshUser}
      />

      {/* Identidade */}
      <Section
        title="Identidade"
        description="Informações vinculadas à sua conta."
      >
        <div
          className="
          relative overflow-hidden
          rounded-lg border border-border
          bg-surface-card
        "
        >
          {/* Detalhe decorativo */}
          <div
            className="
            absolute left-0 top-0 h-full w-1
            bg-accent-orange
          "
          />

          <div className="flex flex-col gap-5 p-5 sm:p-6">
            {/* Cabeçalho do cartão */}
            <div className="flex items-center gap-4">
              <div
                className="
                flex size-14 shrink-0 items-center justify-center
                rounded-lg border border-accent-orange/20
                bg-accent-orange/10
                text-accent-orange
              "
              >
                <UserRound size={28} strokeWidth={1.6} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-text-muted">
                    Informações da conta
                  </p>
                  {!loadingUser && user.active !== undefined && (
                    <span
                      className={
                        user.active
                          ? "rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400"
                          : "rounded-full border border-red-500/25 bg-red-500/10 px-2 py-0.5 text-[11px] font-medium text-red-400"
                      }
                    >
                      {user.active ? "Ativa" : "Inativa"}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm text-text-muted">
                  {formattedCreatedAt
                    ? `Membro desde ${formattedCreatedAt}`
                    : "Dados pessoais da sua conta"}
                </p>
              </div>
            </div>

            <div className="h-px bg-border-subtle" />

            {/* Nome */}
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-text-muted">Nome completo</p>

                <h3 className="mt-1 truncate text-lg text-text-strong">
                  {loadingUser
                    ? "Carregando..."
                    : user.name || "Nome não informado"}
                </h3>
              </div>

              <button
                onClick={() => setEditingName(true)}
                aria-label="Editar nome"
                className="
                  flex size-9 shrink-0 items-center justify-center
                  rounded-lg border border-border
                  text-text-muted
                  transition-all duration-200
                  hover:border-accent-orange/30
                  hover:bg-accent-orange/10
                  hover:text-accent-orange
                "
              >
                <Pencil size={15} />
              </button>
            </div>

            {/* Email */}
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-text-muted">Endereço de e-mail</p>

                <h3 className="mt-1 truncate text-sm text-text-strong sm:text-base">
                  {loadingUser
                    ? "Carregando..."
                    : user.email || "E-mail não informado"}
                </h3>
              </div>

              <button
                onClick={() => setEditingEmail(true)}
                aria-label="Editar e-mail"
                className="
                  flex size-9 shrink-0 items-center justify-center
                  rounded-lg border border-border
                  text-text-muted
                  transition-all duration-200
                  hover:border-accent-orange/30
                  hover:bg-accent-orange/10
                  hover:text-accent-orange
                "
              >
                <Pencil size={15} />
              </button>
            </div>
          </div>
        </div>
      </Section>

      {/* Segurança */}
      <Section
        title="Segurança"
        description="Gerencie a proteção e o acesso à sua conta."
      >
        <div className="space-y-3">
          {/* Autenticação em dois fatores (2FA) */}
          <div
            className="
              flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between
              rounded-lg border border-border
              bg-surface-card p-4 sm:p-5
            "
          >
            <div className="flex min-w-0 items-center gap-4">
              <div
                className={
                  user.twoFactorEnabled
                    ? "flex size-11 shrink-0 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
                    : "flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-secondary text-text-muted"
                }
              >
                <ShieldCheck size={20} />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-medium text-text-strong">
                    Autenticação em dois fatores (2FA)
                  </h3>

                  {!loadingUser && (
                    <span
                      className={
                        user.twoFactorEnabled
                          ? "shrink-0 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400"
                          : "shrink-0 rounded-full border border-border bg-surface-secondary px-2 py-0.5 text-[11px] font-medium text-text-muted"
                      }
                    >
                      {user.twoFactorEnabled ? "Ativo" : "Inativo"}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs leading-relaxed text-text-muted">
                  {loadingUser
                    ? "Verificando status..."
                    : user.twoFactorEnabled
                      ? "Sua conta está protegida com verificação em duas etapas."
                      : "A verificação em duas etapas não está ativa nesta conta."}
                </p>
              </div>
            </div>

            {!loadingUser && (
              <button
                type="button"
                onClick={() =>
                  openTwoFactorModal(
                    user.twoFactorEnabled ? "disable" : "enable",
                  )
                }
                className={
                  user.twoFactorEnabled
                    ? "shrink-0 self-end sm:self-auto rounded-md border border-red-500/25 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-400 transition-colors hover:border-red-500/40 hover:bg-red-500/15"
                    : "shrink-0 self-end sm:self-auto rounded-md bg-accent-orange px-3.5 py-2 text-xs font-semibold text-on-accent transition-colors hover:bg-accent-medium"
                }
              >
                {user.twoFactorEnabled ? "Desativar" : "Ativar"}
              </button>
            )}
          </div>

          <button
            onClick={() => setEditingPassword(true)}
            className="
              group flex w-full items-center justify-between gap-4
              rounded-lg border border-border
              bg-surface-card p-4 sm:p-5
              text-left
              transition-all duration-200
              hover:border-accent-orange/25
              hover:bg-surface-hover
            "
          >
            <div className="flex min-w-0 items-center gap-4">
              <div
                className="
                flex size-11 shrink-0 items-center justify-center
                rounded-lg border border-border
                bg-surface-secondary
                text-text-muted
                transition-colors
                group-hover:border-accent-orange/20
                group-hover:text-accent-orange
              "
              >
                <LockKeyhole size={20} />
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-medium text-text-strong">
                  Alterar senha
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-text-muted">
                  Atualize sua senha utilizando sua senha atual.
                </p>
              </div>
            </div>

            <ChevronRight
              size={18}
              className="
                shrink-0 text-muted-soft
                transition-transform duration-200
                group-hover:translate-x-1
                group-hover:text-accent-orange
              "
            />
          </button>
        </div>
      </Section>

      <Section
        title="Sessões"
        description="Gerencie os dispositivos conectados à sua conta."
      >
        <div className="space-y-4">
          {/* Lista de sessões ativas */}
          <div className="space-y-2.5">
            {loadingSessions ? (
              <div className="rounded-lg border border-border bg-surface-card p-4 text-sm text-text-muted">
                Carregando sessões ativas...
              </div>
            ) : sessions.length === 0 ? (
              <div className="rounded-lg border border-border bg-surface-card p-4 text-sm text-text-muted">
                Nenhuma sessão ativa encontrada.
              </div>
            ) : (
              sessions.map((session) => (
                <SessionItemCard
                  key={session.id}
                  session={session}
                  revoking={revokingSessionId === session.id}
                  onRevoke={() => handleRevokeSession(session.id, session.current)}
                />
              ))
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Sessão atual */}
          <button
            type="button"
            onClick={handleLogout}
            className="
        group flex items-center gap-3
        rounded-lg border border-border
        bg-surface-card px-4 py-3
        text-left transition-all duration-200
        hover:border-accent-orange/25
        hover:bg-surface-hover
      "
          >
            <LogOut
              size={17}
              className="shrink-0 text-text-muted transition-colors group-hover:text-accent-orange"
            />

            <span className="min-w-0 flex-1 text-sm font-medium text-text-strong">
              Sair da sessão
            </span>

            <ChevronRight
              size={15}
              className="shrink-0 text-muted-soft transition-transform group-hover:translate-x-0.5 group-hover:text-accent-orange"
            />
          </button>

          {/* Todas as sessões */}
          <button
            type="button"
            onClick={handleLogoutAll}
            className="
        group flex items-center gap-3
        rounded-lg border border-red-500/25
        bg-red-500/10 px-4 py-3
        text-left transition-all duration-200
        hover:border-red-500/40
        hover:bg-red-500/15
      "
          >
            <ShieldAlert size={17} className="shrink-0 text-red-400" />

            <span className="min-w-0 flex-1 text-sm font-medium text-red-400">
              Sair de todas
            </span>

            <ChevronRight
              size={15}
              className="shrink-0 text-red-400/60 transition-transform group-hover:translate-x-0.5 group-hover:text-red-400"
            />
          </button>
          </div>
        </div>
      </Section>
    </div>
  );
}

function getDeviceIcon(deviceType?: string | null) {
  switch (deviceType) {
    case "Mobile":
      return Smartphone;
    case "Tablet":
      return Tablet;
    case "Desktop":
      return Monitor;
    default:
      return Globe;
  }
}

function formatSessionLoginAt(loginAt?: string | null) {
  if (!loginAt) {
    return "Horário indisponível";
  }
  const date = new Date(loginAt);
  if (Number.isNaN(date.getTime())) {
    return "Horário indisponível";
  }
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function resolveOperatingSystem(userAgent?: string | null) {
  if (!userAgent) {
    return "SO desconhecido";
  }
  const ua = userAgent.toLowerCase();
  if (ua.includes("windows")) {
    return "Windows";
  }
  if (ua.includes("ipad") || ua.includes("ipados")) {
    return "iPadOS";
  }
  if (ua.includes("iphone") || ua.includes("ipod") || ua.includes("ios")) {
    return "iOS";
  }
  if (ua.includes("android")) {
    return "Android";
  }
  if (ua.includes("cros")) {
    return "ChromeOS";
  }
  if (ua.includes("mac os") || ua.includes("macintosh")) {
    return "macOS";
  }
  if (ua.includes("linux")) {
    return "Linux";
  }
  return "SO desconhecido";
}

function SessionItemCard({
  session,
  revoking,
  onRevoke,
}: {
  session: AuthSession;
  revoking: boolean;
  onRevoke: () => void;
}) {
  const DeviceIcon = getDeviceIcon(session.deviceType);
  const deviceLabel = session.deviceType || "Desconhecido";
  const osLabel = resolveOperatingSystem(session.userAgent);
  const loginAtLabel = formatSessionLoginAt(session.loginAt ?? session.createdAt);

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface-card p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
        <div
          className={
            session.current
              ? "flex size-10 shrink-0 items-center justify-center rounded-lg border border-accent-orange/30 bg-accent-orange/10 text-accent-orange"
              : "flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-secondary text-text-muted"
          }
        >
          <DeviceIcon size={18} />
        </div>

        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-text-strong">
              {deviceLabel}
            </span>
            {session.current && (
              <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
                Sessão atual
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Cpu size={12} className="shrink-0" />
              <span className="truncate">{osLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={12} className="shrink-0" />
              <span>Login em {loginAtLabel}</span>
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onRevoke}
        disabled={revoking}
        aria-label={`Sair da sessão ${deviceLabel}`}
        className="
          inline-flex shrink-0 items-center justify-between gap-2 self-end sm:self-auto
          rounded-md border border-red-500/25 bg-red-500/10
          px-3 py-1.5 text-xs font-medium text-red-400
          transition-colors duration-200
          hover:border-red-500/40 hover:bg-red-500/15
          disabled:cursor-not-allowed disabled:opacity-50
        "
      >
        <span>{revoking ? "Saindo..." : "Sair"}</span>
        <LogOut size={14} className="shrink-0" />
      </button>
    </div>
  );
}
