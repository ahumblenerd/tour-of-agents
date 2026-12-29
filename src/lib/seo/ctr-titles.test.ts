import { describe, it, expect } from "vitest";
import { langchainAlternatives } from "@/lib/blog/posts/langchain-alternatives";
import { whatIsTheAgentLoop } from "@/lib/blog/posts/what-is-the-agent-loop";
import { anthropicSdk } from "@/lib/seo/comparisons/anthropic-sdk";

// Pages with the most Search Console impressions and the worst CTR
// (Dec 2026, 90d). Google cuts titles at ~60 chars, so the query people
// actually typed must sit at the front of the title.
const cases = [
  { page: langchainAlternatives, query: "langchain alternatives" },
  { page: whatIsTheAgentLoop, query: "agent loop" },
  { page: anthropicSdk, query: "claude agent sdk" },
];

describe("high-impression page titles lead with the searched query", () => {
  it.each(cases)("$query", ({ page, query }) => {
    const head = page.title.toLowerCase().slice(0, 40);
    expect(head).toContain(query);
    expect(page.description.toLowerCase()).toContain(query);
  });
});
