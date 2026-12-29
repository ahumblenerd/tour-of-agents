import { describe, it, expect } from "vitest";
import {
  certUrl,
  linkedinShareUrl,
  linkedinAddToProfileUrl,
  twitterShareUrl,
} from "./share-links";

const CERT = "https://tinyagents.dev/certificate?name=Jos%C3%A9%20O'Brien";

describe("certUrl", () => {
  it("encodes the name into the certificate URL", () => {
    expect(certUrl("José O'Brien")).toBe(CERT);
  });
});

describe("linkedinShareUrl", () => {
  const u = new URL(linkedinShareUrl("José O'Brien"));

  // share-offsite drops the url param when mobile hands off to the
  // LinkedIn app; the feed composer with prefilled text survives it.
  it("uses the feed composer, not share-offsite", () => {
    expect(u.origin + u.pathname).toBe("https://www.linkedin.com/feed/");
    expect(u.searchParams.get("shareActive")).toBe("true");
  });

  it("prefills text that ends with the certificate URL so LinkedIn unfurls it", () => {
    const text = u.searchParams.get("text")!;
    expect(text).toContain("José O'Brien");
    expect(text.trim().endsWith(CERT)).toBe(true);
  });
});

describe("linkedinAddToProfileUrl", () => {
  const u = new URL(linkedinAddToProfileUrl("José O'Brien", new Date(2026, 11, 30)));
  const p = u.searchParams;

  it("opens LinkedIn's add-certification form", () => {
    expect(u.origin + u.pathname).toBe("https://www.linkedin.com/profile/add");
    expect(p.get("startTask")).toBe("CERTIFICATION_NAME");
  });

  it("fills course, issuer, issue date and credential URL", () => {
    expect(p.get("name")).toBe("A Tour of Agents");
    expect(p.get("organizationName")).toBe("tinyagents.dev");
    expect(p.get("issueYear")).toBe("2026");
    expect(p.get("issueMonth")).toBe("12");
    expect(p.get("certUrl")).toBe(CERT);
  });
});

describe("twitterShareUrl", () => {
  it("includes the certificate URL in the tweet text", () => {
    const text = new URL(twitterShareUrl("Ana")).searchParams.get("text")!;
    expect(text).toContain("https://tinyagents.dev/certificate?name=Ana");
  });
});
