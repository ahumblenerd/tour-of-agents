const SITE = "https://tinyagents.dev";
const COURSE = "A Tour of Agents";

export function certUrl(name: string): string {
  return `${SITE}/certificate?name=${encodeURIComponent(name)}`;
}

function shareText(name: string): string {
  return `${name} completed ${COURSE} — built an AI agent framework in ~60 lines of Python. No LangChain needed.\n\n${certUrl(name)}`;
}

/**
 * LinkedIn share-offsite with the certificate URL, so LinkedIn builds the
 * post from the page's OG card (image + title). Known trade-off: on some
 * phones the hand-off to the LinkedIn app can drop the url param.
 */
export function linkedinShareUrl(name: string): string {
  const q = new URLSearchParams({ url: certUrl(name) });
  return `https://www.linkedin.com/sharing/share-offsite/?${q}`;
}

/** Opens LinkedIn's "Add license or certification" form, pre-filled. */
export function linkedinAddToProfileUrl(name: string, issued: Date = new Date()): string {
  const q = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: COURSE,
    organizationName: "tinyagents.dev",
    issueYear: String(issued.getFullYear()),
    issueMonth: String(issued.getMonth() + 1),
    certUrl: certUrl(name),
  });
  return `https://www.linkedin.com/profile/add?${q}`;
}

export function twitterShareUrl(name: string): string {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText(name))}`;
}
