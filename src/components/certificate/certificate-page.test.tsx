import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { CertificatePage } from "./certificate-page";

vi.mock("@/lib/analytics/posthog", () => ({ trackShareClicked: vi.fn() }));

describe("CertificatePage", () => {
  it("links LinkedIn share to share-offsite with the certificate URL", () => {
    render(<CertificatePage name="Ana Lee" />);
    const href = screen.getByRole("link", { name: /Share on LinkedIn/i }).getAttribute("href")!;
    const u = new URL(href);
    expect(u.origin + u.pathname).toBe("https://www.linkedin.com/sharing/share-offsite/");
    expect(u.searchParams.get("url")).toBe("https://tinyagents.dev/certificate?name=Ana%20Lee");
  });

  it("offers adding the certificate to the LinkedIn profile", () => {
    render(<CertificatePage name="Ana Lee" />);
    const href = screen.getByRole("link", { name: /Add to LinkedIn profile/i }).getAttribute("href")!;
    expect(href).toContain("https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME");
  });
});
