const FALLBACK_BACKEND_URL = "http://localhost:8080";

export function getBackendUrl(): string {
  const configured =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    FALLBACK_BACKEND_URL;

  return configured.trim().replace(/\/+$/, "");
}

export function getBackendApiBaseUrl(): string {
  const backendUrl = getBackendUrl();
  return backendUrl.endsWith("/api") ? backendUrl : `${backendUrl}/api`;
}
