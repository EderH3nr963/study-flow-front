import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AccountSettingsTab } from "@/components/features/settings/account-settings-tab";

const meMock = vi.hoisted(() => vi.fn());
const getSessionsMock = vi.hoisted(() => vi.fn());
const revokeSessionMock = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/services/user", () => ({
  userService: {
    me: meMock,
    updateName: vi.fn(),
    requestEmailChange: vi.fn(),
    verifyEmailCode: vi.fn(),
    updatePassword: vi.fn(),
    enableTwoFactor: vi.fn(),
    requestDisableTwoFactor: vi.fn(),
    verifyDisableTwoFactor: vi.fn(),
  },
}));

vi.mock("@/services/auth", () => ({
  authService: {
    logout: vi.fn(),
    logoutAll: vi.fn(),
    getSessions: getSessionsMock,
    revokeSession: revokeSessionMock,
  },
}));

describe("AccountSettingsTab Sessions", () => {
  beforeEach(() => {
    meMock.mockReset();
    getSessionsMock.mockReset();
    revokeSessionMock.mockReset();
    meMock.mockResolvedValue({
      id: "user-1",
      name: "StudyFlow User",
      email: "user@example.com",
      active: true,
      twoFactorEnabled: false,
    });
  });

  it("renders active sessions with device type, operating system, login time and current badge", async () => {
    getSessionsMock.mockResolvedValueOnce([
      {
        id: "session-1",
        deviceType: "Desktop",
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0",
        location: "Localhost",
        loginAt: "2026-12-29T12:30:00",
        current: true,
      },
      {
        id: "session-2",
        deviceType: "Mobile",
        userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari/537.36",
        location: "São Paulo, BR",
        loginAt: "2026-12-28T09:15:00",
        current: false,
      },
    ]);

    render(<AccountSettingsTab />);

    await waitFor(() => {
      expect(screen.getByText("Desktop")).toBeInTheDocument();
    });

    expect(screen.getByText("Sessão atual")).toBeInTheDocument();
    expect(screen.getByText("Windows")).toBeInTheDocument();
    expect(screen.getByText("Mobile")).toBeInTheDocument();
    expect(screen.getByText("Android")).toBeInTheDocument();
    expect(screen.queryByText("Localhost")).not.toBeInTheDocument();
    expect(screen.getAllByText(/Login em /i)).toHaveLength(2);
  });

  it("revokes a selected session and removes it from the list", async () => {
    getSessionsMock.mockResolvedValueOnce([
      {
        id: "session-1",
        deviceType: "Desktop",
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0",
        loginAt: "2026-12-29T12:30:00",
        current: true,
      },
      {
        id: "session-2",
        deviceType: "Mobile",
        userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari/537.36",
        loginAt: "2026-12-28T09:15:00",
        current: false,
      },
    ]);
    revokeSessionMock.mockResolvedValueOnce(undefined);

    render(<AccountSettingsTab />);

    await waitFor(() => {
      expect(screen.getByText("Mobile")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Sair da sessão Mobile" }));

    await waitFor(() => {
      expect(revokeSessionMock).toHaveBeenCalledWith("session-2");
    });

    await waitFor(() => {
      expect(screen.queryByText("Mobile")).not.toBeInTheDocument();
    });
    expect(screen.getByText("Desktop")).toBeInTheDocument();
  });
});
