import { describe, it, expect } from "vitest";
import { certificateImagePath, nameFromImageFile, normalizeName } from "./og-image";

describe("certificate OG image URL", () => {
  it("is a path ending in .png, with no query string", () => {
    const p = certificateImagePath("José O'Brien");
    expect(p).toBe("/api/og/certificate/Jos%C3%A9%20O'Brien.png");
    expect(p).not.toContain("?");
  });

  it("round-trips the name through the file segment", () => {
    const file = certificateImagePath("Priya Ramesh").split("/").pop()!;
    expect(nameFromImageFile(file)).toBe("Priya Ramesh");
  });

  it("falls back to Engineer and capitalizes", () => {
    expect(normalizeName("")).toBe("Engineer");
    expect(normalizeName("   ")).toBe("Engineer");
    expect(normalizeName("ana lee")).toBe("Ana Lee");
    expect(normalizeName("x".repeat(80))).toHaveLength(50);
  });
});
