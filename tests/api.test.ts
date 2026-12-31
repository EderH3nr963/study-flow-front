import { describe, expect, it } from "vitest";
import api from "@/services/api";

describe("api client", () => {
  it("sends credentials so backend HTTP-only cookies are included", () => {
    expect(api.defaults.withCredentials).toBe(true);
  });

  it("uses same-origin requests so API cookies are first-party", () => {
    expect(api.defaults.baseURL).toBe("");
  });
});
