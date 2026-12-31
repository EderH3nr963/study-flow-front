import { describe, expect, it } from "vitest";
import api from "@/services/api";

describe("api client", () => {
  it("sends credentials so backend HTTP-only cookies are included", () => {
    expect(api.defaults.withCredentials).toBe(true);
  });

  it("points to the API base URL", () => {
    expect(api.defaults.baseURL).toBe("http://localhost:8080");
  });
});
