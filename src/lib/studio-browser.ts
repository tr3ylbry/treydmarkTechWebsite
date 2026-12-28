import { analyticsHeader, linkEvent, measurementId, sessionIds, studioOrigin } from "./analytics";

const preference = "studio.analytics.v1";
const disableKey = `ga-disable-${measurementId}` as const;
type AnalyticsWindow = Window & { dataLayer?: unknown[]; [disableKey]?: boolean };
let started = false;
let tagFailed = false;
let suspended = false;
let lastPage = "";
let storageFailed = false;
let generation = 0;
let lastActivity = 0;
const sessionLifetime = 30 * 60_000;
let session: { value: string; readAt: number } | undefined;

export function preferenceValue() {
  if ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return "blocked";
  if (storageFailed) return "unsaved";
  try {
    const choice = localStorage.getItem(preference);
    return choice === "yes" || choice === "no" ? choice : "unset";
  } catch {
    return "blocked";
  }
}

export function saveChoice(choice: "yes" | "no") {
  if (choice === "no") stopMeasurement(true);
  try {
    localStorage.setItem(preference, choice);
    storageFailed = localStorage.getItem(preference) !== choice;
  } catch {
    storageFailed = true;
  }
  if (storageFailed) {
    stopMeasurement(true);
    // A quota error can leave an old grant readable across navigation.
    try { localStorage.removeItem(preference); } catch { /* Warn the visitor below. */ }
  }
  window.dispatchEvent(new Event("studio-choice"));
}

function disabled() {
  try {
    return tagFailed || !!(window as AnalyticsWindow)[disableKey];
  } catch {
    tagFailed = true;
    return true;
  }
}

function suspend(value: boolean) {
  suspended = value;
  try {
    (window as AnalyticsWindow)[disableKey] = value;
  } catch {
    tagFailed = true;
  }
}

function tag(...args: unknown[]) {
  if (!args.length || tagFailed) return;
  try {
    const target = window as AnalyticsWindow;
    target.dataLayer ??= [];
    // eslint-disable-next-line prefer-rest-params -- gtag consumes an Arguments object, not an array.
    target.dataLayer.push(arguments);
  } catch {
    // Never let a broken tag interrupt withdrawal or retain a stale identity.
    generation++;
    session = undefined;
    tagFailed = true;
    suspend(true);
  }
}

export function stopMeasurement(revoke: boolean) {
  generation++;
  session = undefined;
  lastPage = "";
  if (started && !suspended) {
    tag("consent", "update", { analytics_storage: "denied" });
    suspend(true);
  }
  if (!revoke) return;
  try {
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.split("=")[0].trim();
      if (name === "_ga" || name === "_ga_" + measurementId.slice(2)) {
        const expired = name + "=; Max-Age=0; Path=/; SameSite=Lax";
        document.cookie = expired;
        // Also revoke parent-domain cookies set by the tag's original startup defaults.
        if (location.origin === studioOrigin) document.cookie = expired + "; Domain=treydmarktech.com";
      }
    }
  } catch {
    // Disabled cookies must not prevent revocation.
  }
}

function refreshSession() {
  // Never wait for a tag, cookie or network callback on the submission path.
  const token = ++generation;
  const readAt = Date.now();
  const current = () => token === generation && lastPage === location.pathname &&
    preferenceValue() === "yes" && Date.now() - readAt < 10_000;
  tag("get", measurementId, "client_id", (client: unknown) => {
    if (!current() || typeof client !== "string") return;
    tag("get", measurementId, "session_id", (id: unknown) => {
      const value = client + ":" + String(id);
      if (current() && sessionIds(value)) session = { value, readAt };
    });
  });
}

export function inquiryAnalyticsHeaders(): Record<string, string> {
  if (!session || disabled() || !lastPage || location.pathname !== lastPage ||
      Date.now() - lastActivity >= sessionLifetime || preferenceValue() !== "yes") return {};
  return { [analyticsHeader]: session.value };
}

function referrer() {
  try {
    const url = new URL(document.referrer);
    return url.protocol === "https:" && url.origin !== studioOrigin ? url.origin + "/" : "";
  } catch {
    return "";
  }
}

export function measurePage(path: string, fixture: boolean) {
  if (path !== location.pathname || preferenceValue() !== "yes" || (!fixture && location.origin !== studioOrigin)) return;
  if (tagFailed) return;
  if (suspended) {
    suspend(false);
    if (!disabled()) tag("consent", "update", { analytics_storage: "granted" });
  }
  if (disabled()) return;
  const locationFields = {
    page_location: studioOrigin + path,
    page_referrer: lastPage ? studioOrigin + lastPage : referrer(),
  };
  if (!started) {
    started = true;
    tag("consent", "default", {
      analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    });
    const settings = {
      ...locationFields, send_page_view: false, cookie_domain: "none", cookie_path: "/",
      allow_google_signals: false, allow_ad_personalization_signals: false,
    };
    // Google's tag can initialize a destination on "js", before "config" runs.
    tag("set", settings);
    tag("js", new Date());
    tag("config", measurementId, settings);
    if (disabled()) return;
    if (!fixture) {
      const script = document.createElement("script");
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
      document.head.appendChild(script);
    }
  }
  if (path !== lastPage) {
    session = undefined;
    lastActivity = Date.now();
    lastPage = path;
    tag("event", "page_view", { ...locationFields, page_title: document.title });
    refreshSession();
  }

  function click(event: MouseEvent) {
    if (!(event.target instanceof Element) || location.pathname !== path || disabled() || preferenceValue() !== "yes") return;
    const name = linkEvent(event.target.closest("a")?.getAttribute("href") ?? "");
    if (name) {
      if (Date.now() - lastActivity >= sessionLifetime) session = undefined;
      lastActivity = Date.now();
      tag("event", name, locationFields);
      refreshSession();
    }
  }
  function focus(event: FocusEvent) {
    if (event.target instanceof Element && event.target.closest("#contact form") && preferenceValue() === "yes") {
      if (!session || Date.now() - session.readAt > 60_000) refreshSession();
    }
  }
  document.addEventListener("click", click);
  document.addEventListener("focusin", focus);
  return () => {
    document.removeEventListener("click", click);
    document.removeEventListener("focusin", focus);
  };
}
