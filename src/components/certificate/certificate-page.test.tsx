import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { CertificatePage } from "./certificate-page";

vi.mock("@/lib/analytics/posthog", () => ({ trackShareClicked: vi.fn() }));

describe("CertificatePage", () => {
  it("links LinkedIn share to the feed composer, not share-offsite", () => {
    render(<CertificatePage name="Ana Lee" />);
    const href = screen.getByRole("link", { name: /Share on LinkedIn/i }).getAttribute("href")!;
    expect(href).toMatch(/^https:\/\/www\.linkedin\.com\/feed\/\?shareActive=true/);
    expect(href).not.toContain("share-offsite");
  });

  it("offers adding the certificate to the LinkedIn profile", () => {
    render(<CertificatePage name="Ana Lee" />);
    const href = screen.getByRole("link", { name: /Add to LinkedIn profile/i }).getAttribute("href")!;
    expect(href).toContain("https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME");
  });
});
