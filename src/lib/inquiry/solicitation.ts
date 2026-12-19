// Label only direct pitches. A URL, an SEO reference or a renewal question alone is not enough.
export function isPossibleSolicitation(message: string): boolean {
  const text = message.trim().replace(/\s+/g, " ")
    .replace(/^(?:hi|hello|hey|dear),?(?: (?:team|there|trey|treydmark(?: tech)?(?: team)?))?[,!.:]? /i, "");
  if (/\b(?:we|i) (?:need|want|would like|am looking for|are looking for)\b|\b(?:can|could) you help\b/i.test(text)) return false;

  return /^renew your search index listing\b.*\b(?:[a-z0-9-]+\.)+[a-z]{2,63}\b/i.test(text)
    || /^we offer (?:professional )?seo services to improve your (?:website |search )?rankings\b/i.test(text);
}
