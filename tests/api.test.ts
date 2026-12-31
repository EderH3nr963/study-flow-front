import { describe, expect, it } from "vitest";
import api from "@/services/api";

describe("api client", () => {
  it("sends credentials so backend HTTP-only cookies are included", () => {
    expect(api.defaults.withCredentials).toBe(true);
  });

  it("uses NEXT_PUBLIC_API_BASE_URL as the API base URL", () => {
    expect(api.defaults.baseURL).toBe(
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080",
    );
  });
});
