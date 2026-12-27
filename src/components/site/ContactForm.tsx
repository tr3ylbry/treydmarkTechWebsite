"use client";

import {
  ChangeEvent,
  type CSSProperties,
  FormEvent,
  KeyboardEvent,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import { inquiryAnalyticsHeaders } from "@/lib/studio-browser";
import { studioEmail } from "@/lib/site-content";

const subscribe = () => () => {};

import { budgetOptions, inquiryLimits, introTopicLimit, isMailbox, serviceOptions, timelineOptions, validateInquiry, type InquiryField, type FieldErrors } from "@/lib/inquiry-schema";

const inputClassName =
  "interactive-field mt-2 h-12 w-full rounded-md border border-white/10 bg-[#0B0B0C] px-4 text-sm text-[#F5F5F2] outline-none placeholder:text-[#73737A]";

const websitePrefix = "https://";
const configuredEmail = process.env.NEXT_PUBLIC_CONTACT_FALLBACK_EMAIL?.trim();
const fallbackEmail = configuredEmail && isMailbox(configuredEmail) && !/[?%#]/.test(configuredEmail)
  ? configuredEmail : studioEmail;
const genericSubmitError =
  "The inquiry could not be sent. Please try again in a few minutes.";

export function ContactForm() {
  const [intro, setIntro] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitting = useRef(false);
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const touched = useRef(new Set<InquiryField>());
  const statusRef = useRef<HTMLParagraphElement>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [websiteValue, setWebsiteValue] = useState("");
  const [resetToken, setResetToken] = useState(0);

  function selectInquiry(short: boolean) {
    if (submitting.current || short === intro) return;
    touched.current.clear();
    setFieldErrors({});
    setSubmitError(null);
    setSubmitSuccess(null);
    setIntro(short);
  }

  // A fragment identifies the requested form without putting any answers in the URL.
  const followFragment = useEffectEvent(() => {
    if (location.hash === "#intro-call") selectInquiry(true);
    if (location.hash === "#contact") selectInquiry(false);
  });

  useEffect(() => {
    followFragment();
    window.addEventListener("hashchange", followFragment);
    return () => window.removeEventListener("hashchange", followFragment);
  }, []);

  function clearFieldError(field: InquiryField) {
    setSubmitSuccess(null);
    setFieldErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  useEffect(() => {
    if (isSubmitting || (!submitError && !submitSuccess)) return;
    // Keep reset-induced blur out of the next validation cycle.
    statusRef.current?.focus();
    submitting.current = false;
  }, [isSubmitting, submitError, submitSuccess]);

  function validateText(form: HTMLFormElement, target: EventTarget, blur: boolean) {
    if (submitting.current || !(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return;
    const field = (target.id === "website-display" ? "website" : target.name) as InquiryField;
    if (!["name", "email", "phone", "business", "website", "message"].includes(field)) return;
    if (blur) touched.current.add(field);
    if (!touched.current.has(field)) return;
    const values = Object.fromEntries(new FormData(form)) as Record<InquiryField, string>;
    if (field === "website") values.website = getWebsiteSubmissionValue(target.value);
    const error = validateInquiryForm(values)[field];
    setFieldErrors(current => ({ ...current, [field]: error }));
  }

  function handleWebsiteChange(event: ChangeEvent<HTMLInputElement>) {
    setWebsiteValue(stripWebsiteProtocol(event.target.value));
    clearFieldError("website");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries()) as Record<
      InquiryField,
      string
    >;
    const nextFieldErrors = validateInquiryForm(payload);

    setSubmitError(null);
    setSubmitSuccess(null);
    Object.keys(payload).forEach(key => touched.current.add(key as InquiryField));
    flushSync(() => setFieldErrors(nextFieldErrors));

    if (Object.keys(nextFieldErrors).length > 0) {
      const first = Object.keys(nextFieldErrors)[0];
      const id = intro && first === "message" ? "topic" : first === "website" ? "website-display" : ["service", "budget", "timeline"].includes(first) ? `${first}-trigger` : first;
      const invalid = form.querySelector<HTMLElement>(`[id="${id}"]`);
      // Safari can focus the input without revealing it during a smooth page scroll.
      invalid?.focus({ preventScroll: true });
      invalid?.scrollIntoView({ block: "center", behavior: "instant" });
      return;
    }

    submitting.current = true;
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...inquiryAnalyticsHeaders(),
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        setSubmitError(await getSafeSubmitError(response));
        return;
      }

      const result: unknown = await response.json();
      if (!result || typeof result !== "object" || !("success" in result) || result.success !== true || !("code" in result) || result.code !== "accepted") {
        throw new Error("Unconfirmed submission");
      }
      touched.current.clear();
      // Only clear the submitted fields, never the inactive draft.
      for (const field of form.querySelectorAll("input, textarea")) {
        if (field.closest("fieldset[hidden]")) continue;
        if (field instanceof HTMLTextAreaElement ||
            (field instanceof HTMLInputElement && field.type !== "hidden")) field.value = "";
      }
      if (!intro) {
        setWebsiteValue("");
        setResetToken((current) => current + 1);
      }
      setFieldErrors({});
      setSubmitSuccess(intro
        ? "Request received. I’ll email you to arrange a time. No appointment has been booked."
        : "Inquiry accepted for sending. I’ll review the details and follow up by email or phone."
      );
    } catch {
      setSubmitError("We could not confirm your inquiry was accepted. Please contact Treydmark directly before retrying.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      id="intro-call"
      method="post"
      onSubmit={handleSubmit}
      onBlur={event => validateText(event.currentTarget, event.target, true)}
      onChange={event => {
        setSubmitSuccess(null);
        validateText(event.currentTarget, event.target, false);
      }}
      noValidate
      aria-busy={isSubmitting}
      className="min-w-0 scroll-mt-28 rounded-lg border border-white/10 bg-[#101011] p-5 shadow-[var(--surface-shadow)] sm:p-7"
    >
      <noscript>Please enable JavaScript to use the form or email <a href={`mailto:${fallbackEmail}`} className="break-all underline">{fallbackEmail}</a>.</noscript>
      <fieldset disabled={!hydrated || isSubmitting} className="min-w-0">
      <div role="group" aria-label="Inquiry Type" className="mb-5 flex flex-wrap gap-2">
        {[false, true].map(short => (
          <button
            key={String(short)}
            type="button"
            aria-pressed={short === intro}
            onClick={() => {
              if (short === intro || submitting.current) return;
              selectInquiry(short);
              // Keep repeated CTA clicks and reloads consistent without jumping or adding history.
              window.history.replaceState(null, "", short ? "#intro-call" : "#contact");
            }}
            className="min-h-11 rounded-full border border-white/30 px-3 py-3 text-sm font-medium text-[#D7D7D1] hover:border-[#E6B8A2] aria-pressed:border-[#E6B8A2] aria-pressed:bg-[#E6B8A2] aria-pressed:font-semibold aria-pressed:text-[#0B0B0C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6B8A2] max-[375px]:w-full sm:px-4"
          >
            {short ? "15-Minute Intro Call" : "Project Inquiry"}
          </button>
        ))}
      </div>
      {intro && (
        <>
          <input type="hidden" name="kind" value="introduction" />
          <p className="mb-6 text-sm leading-6 text-[#C9C9C3]">
            I’ll email you to find a time. This request doesn’t book a call.
          </p>
        </>
      )}
      <div hidden aria-hidden="true">
        <label htmlFor="company-website">Leave this field empty</label>
        <input id="company-website" name="companyWebsite" type="text" tabIndex={-1} autoComplete="off" maxLength={inquiryLimits.companyWebsite} />
      </div>
      <div className="grid gap-6 md:grid-cols-2 md:gap-5">
        <Field
          label="Name"
          name="name"
          placeholder="Your Name"
          required
          error={fieldErrors.name}
          onValueChange={clearFieldError}
        />
        <Field
          label="Email"
          name="email"
          placeholder="you@business.com"
          type="email"
          required
          error={fieldErrors.email}
          onValueChange={clearFieldError}
        />
      </div>
      <fieldset hidden={!intro} disabled={!intro} className="mt-5 min-w-0">
        <label htmlFor="topic" className="text-sm font-medium">What would you like to discuss? (optional)</label>
        <textarea id="topic" name="message" rows={3} maxLength={introTopicLimit}
          aria-invalid={intro && Boolean(fieldErrors.message)}
          aria-describedby={intro && fieldErrors.message ? "topic-error" : undefined}
          className="interactive-field mt-2 w-full rounded-md border border-white/10 bg-[#0B0B0C] px-4 py-3 text-base"
        />
        {intro && <FieldError id="topic-error" message={fieldErrors.message} />}
      </fieldset>
      <fieldset disabled={intro} hidden={intro} className="min-w-0">
      <div className="mt-6 grid gap-6 md:mt-5 md:grid-cols-2 md:gap-5">
        <Field
          label="Phone"
          name="phone"
          placeholder="(555) 555-5555"
          type="tel"
          error={fieldErrors.phone}
          onValueChange={clearFieldError}
        />
        <Field
          label="Business Name"
          name="business"
          placeholder="Business Name"
          error={fieldErrors.business}
          onValueChange={clearFieldError}
        />
        <WebsiteField
          value={websiteValue}
          error={fieldErrors.website}
          onChange={handleWebsiteChange}
        />
        <CustomSelectField
          key={`service-${resetToken}`}
          label="Service Interested In"
          name="service"
          options={serviceOptions}
          required
          error={fieldErrors.service}
          onValueChange={clearFieldError}
        />
        <CustomSelectField
          key={`budget-${resetToken}`}
          label="Budget Range"
          name="budget"
          options={budgetOptions}
          required
          error={fieldErrors.budget}
          onValueChange={clearFieldError}
        />
        <CustomSelectField
          key={`timeline-${resetToken}`}
          label="Timeline"
          name="timeline"
          options={timelineOptions}
          required
          error={fieldErrors.timeline}
          onValueChange={clearFieldError}
        />
        <div className="md:col-span-2">
          <label
            htmlFor="message"
            className="text-sm font-medium text-[#F5F5F2]"
          >
            Project Details
          </label>
          <textarea
            id="message"
            name="message"
            rows={6}
            required
            minLength={20}
            maxLength={inquiryLimits.message}
            placeholder="What needs to change, and what should the project accomplish?"
            aria-invalid={Boolean(fieldErrors.message)}
            aria-describedby={fieldErrors.message ? "message-error" : undefined}
            data-invalid={fieldErrors.message ? "true" : undefined}
            className={`interactive-field mt-2 w-full rounded-md border border-white/10 bg-[#0B0B0C] px-4 py-3 text-base md:pointer-fine:text-sm text-[#F5F5F2] outline-none placeholder:text-[#73737A] ${
              fieldErrors.message ? "border-[#F8AFAF]" : ""
            }`}
            onChange={() => clearFieldError("message")}
          />
          <FieldError id="message-error" message={fieldErrors.message} />
        </div>
      </div>

      </fieldset>
      <p className="mt-5 text-sm leading-6 text-[#C9C9C3]">
        How we handle your information:{" "}
        <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-[#E6B8A2] underline underline-offset-4">
          Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <button
          type="submit"
          disabled={isSubmitting}
          className="interactive-button w-full rounded-full bg-[#E6B8A2] px-6 py-4 text-sm font-semibold text-[#0B0B0C] hover:bg-[#F1C8B8] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
        >
          {isSubmitting ? "Sending..." : intro ? "Request a 15-Minute Call" : "Send Inquiry"}
        </button>
        <p
          ref={statusRef}
          tabIndex={-1}
          role={submitError ? "alert" : "status"}
          aria-live="polite"
          className={`text-sm ${
            submitError ? "text-[#F8AFAF]" : "text-[#C9C9C3]"
          }`}
        >
          {submitError || submitSuccess || ""}
        </p>
      </div>
      </fieldset>
      {submitError || configuredEmail ? (
        <p className="mt-3 text-sm leading-6 text-[#C9C9C3]">
          Email Treydmark directly at{" "}
          <a href={`mailto:${fallbackEmail}`} className="break-all text-[#E6B8A2] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6B8A2]">
            {fallbackEmail}
          </a>
        </p>
      ) : null}
    </form>
  );
}

function stripWebsiteProtocol(value: string) {
  return value.replace(/^\s*https?:\/\//i, "").trimStart();
}

function getWebsiteSubmissionValue(value: string) {
  const trimmedValue = stripWebsiteProtocol(value).trim();
  return trimmedValue ? `${websitePrefix}${trimmedValue}` : "";
}

function validateInquiryForm(values: Record<InquiryField, string> & { kind?: string }): FieldErrors {
  if (values.kind === "introduction") {
    const result = validateInquiry(values);
    return result.valid ? {} : result.fieldErrors;
  }
  const errors: FieldErrors = {};
  const trimmedWebsite = values.website.trim();

  if (!values.name.trim()) {
    errors.name = "Name is required.";
  }

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (values.phone.trim() && !/^[0-9()+\-\s.]{7,}$/.test(values.phone.trim())) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!values.service.trim()) {
    errors.service = "Select a service.";
  }

  if (!values.budget.trim()) {
    errors.budget = "Select a budget range.";
  }

  if (!values.timeline.trim()) {
    errors.timeline = "Select a timeline.";
  }

  if (!values.message.trim()) {
    errors.message = "Message is required.";
  } else if (values.message.trim().length < 20) {
    errors.message = "Add a little more detail.";
  }

  if (trimmedWebsite) {
    try {
      const url = new URL(getWebsiteSubmissionValue(trimmedWebsite));
      if (!url.hostname.includes(".")) {
        errors.website = "Enter a full website URL.";
      }
    } catch {
      errors.website = "Enter a valid website URL.";
    }
  }

  const serverPolicy = validateInquiry(values);
  if (!serverPolicy.valid) Object.assign(errors, serverPolicy.fieldErrors);
  return errors;
}

async function getSafeSubmitError(response: Response) {
  try {
    const result = (await response.json()) as { error?: unknown };

    if (typeof result.error === "string") {
      if (result.error.toLowerCase().includes("missing required field")) {
        return "Please complete the required fields and try again.";
      }

      if (isSafeUserFacingError(result.error)) {
        return result.error;
      }
    }
  } catch {
    return genericSubmitError;
  }

  return genericSubmitError;
}

function isSafeUserFacingError(message: string) {
  return !/api|apikey|key|token|secret|resend|environment|contact_email|stack|trace/i.test(
    message
  );
}

function Field({
  label,
  name,
  placeholder,
  type = "text",
  required = false,
  error,
  onValueChange,
}: {
  label: string;
  name: "name" | "email" | "phone" | "business";
  placeholder: string;
  type?: string;
  required?: boolean;
  error?: string;
  onValueChange: (field: InquiryField) => void;
}) {
  const errorId = `${name}-error`;

  return (
    <div>
      <label htmlFor={name} className="text-sm font-medium text-[#F5F5F2]">
        {label}
      </label>
      <input
        id={name}
        name={name}
        autoComplete={{ name: "name", email: "email", phone: "tel", business: "organization" }[name]}
        type={type}
        required={required}
        maxLength={inquiryLimits[name]}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        data-invalid={error ? "true" : undefined}
        className={`${inputClassName} max-md:text-base pointer-coarse:text-base ${error ? "border-[#F8AFAF]" : ""}`}
        onChange={() => onValueChange(name)}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

function WebsiteField({
  value,
  error,
  onChange,
}: {
  value: string;
  error?: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div>
      <label
        htmlFor="website-display"
        className="text-sm font-medium text-[#F5F5F2]"
      >
        Existing Website URL (If Applicable)
      </label>
      <div
        data-invalid={error ? "true" : undefined}
        className={`interactive-field mt-2 flex h-12 items-center rounded-md border bg-[#0B0B0C] px-3 ${
          error ? "border-[#F8AFAF]" : "border-white/10"
        }`}
      >
        <span className="mr-3 inline-flex h-8 shrink-0 items-center rounded-full border border-white/12 bg-[#232326] px-3 text-sm text-[#B8B8BE]">
          {websitePrefix}
        </span>
        <input
          id="website-display"
          type="text"
          inputMode="url"
          maxLength={inquiryLimits.website - websitePrefix.length}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          onChange={onChange}
          placeholder="yourbusiness.com"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "website-error" : undefined}
          className="h-full w-full bg-transparent text-base md:pointer-fine:text-sm text-[#F5F5F2] outline-none placeholder:text-[#73737A]"
        />
        <input
          type="hidden"
          name="website"
          value={getWebsiteSubmissionValue(value)}
        />
      </div>
      <FieldError id="website-error" message={error} />
    </div>
  );
}

function CustomSelectField({
  label,
  name,
  options,
  required = false,
  error,
  onValueChange,
}: {
  label: string;
  name: InquiryField;
  options: string[];
  required?: boolean;
  error?: string;
  onValueChange: (field: InquiryField) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [listboxStyle, setListboxStyle] = useState<CSSProperties>({});
  const errorId = `${name}-error`;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function updateListboxPosition() {
      const trigger = containerRef.current?.querySelector("button");
      const triggerRect = trigger?.getBoundingClientRect();

      if (!triggerRect) {
        return;
      }

      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      const viewportOffsetTop = window.visualViewport?.offsetTop ?? 0;
      const gap = 8;
      const availableBelow = viewportHeight - triggerRect.bottom - gap;
      const availableAbove = triggerRect.top - viewportOffsetTop - gap;
      const openAbove = availableBelow < 220 && availableAbove > availableBelow;
      const availableSpace = Math.max(openAbove ? availableAbove : availableBelow, 168);
      const maxHeight = Math.min(256, availableSpace);

      setListboxStyle({
        left: triggerRect.left,
        width: triggerRect.width,
        maxHeight,
        top: openAbove ? undefined : triggerRect.bottom + gap,
        bottom: openAbove ? viewportHeight - triggerRect.top + gap : undefined,
      });

      window.requestAnimationFrame(() => {
        const listbox = listboxRef.current;
        setHasOverflow(Boolean(listbox && listbox.scrollHeight > listbox.clientHeight));
      });
    }

    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleWindowBlur() {
      setIsOpen(false);
    }

    updateListboxPosition();
    window.addEventListener("resize", updateListboxPosition);
    window.addEventListener("scroll", updateListboxPosition, { capture: true, passive: true });
    window.visualViewport?.addEventListener("resize", updateListboxPosition);
    window.visualViewport?.addEventListener("scroll", updateListboxPosition);
    // Mirrored Safari can emit a document-root press before the actual option tap.
    document.body.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      window.removeEventListener("resize", updateListboxPosition);
      window.removeEventListener("scroll", updateListboxPosition, true);
      window.visualViewport?.removeEventListener("resize", updateListboxPosition);
      window.visualViewport?.removeEventListener("scroll", updateListboxPosition);
      document.body.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const frame = window.requestAnimationFrame(() => {
      const listbox = listboxRef.current;
      const option = listbox?.children[highlightedIndex] as HTMLElement | undefined;
      if (!listbox || !option) return;
      // Scroll only the options, leaving page and trigger focus scrolling intact.
      const top = option.offsetTop;
      const bottom = top + option.offsetHeight;
      if (top < listbox.scrollTop) listbox.scrollTop = top;
      else if (bottom > listbox.scrollTop + listbox.clientHeight) {
        listbox.scrollTop = bottom - listbox.clientHeight;
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, highlightedIndex]);

  function openListbox(fromEnd = false) {
    const selectedIndex = options.indexOf(selectedValue);
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : fromEnd ? options.length - 1 : 0);
    setIsOpen(true);
  }

  function commitSelection(option: string) {
    setSelectedValue(option);
    setHighlightedIndex(options.indexOf(option));
    setIsOpen(false);
    onValueChange(name);
  }

  function handleButtonKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) {
        openListbox(event.key === "ArrowUp");
      } else {
        const direction = event.key === "ArrowDown" ? 1 : -1;
        setHighlightedIndex((current) => Math.max(0, Math.min(current + direction, options.length - 1)));
      }
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (isOpen) {
        commitSelection(options[highlightedIndex]);
      } else {
        openListbox();
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
      return;
    }

    if (event.key === "Tab") {
      setIsOpen(false);
      return;
    }

    if (isOpen && (event.key === "Home" || event.key === "End")) {
      event.preventDefault();
      setHighlightedIndex(event.key === "Home" ? 0 : options.length - 1);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={`${name}-trigger`} className="text-sm font-medium text-[#F5F5F2]">
        {label}
      </label>
      <input type="hidden" name={name} value={selectedValue} required={required} />
      <button
        id={`${name}-trigger`}
        type="button"
        role="combobox"
        aria-required={required}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={isOpen ? `${listboxId}-${highlightedIndex}` : undefined}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onClick={() => isOpen ? setIsOpen(false) : openListbox()}
        onKeyDown={handleButtonKeyDown}
        data-invalid={error ? "true" : undefined}
        className={`${inputClassName} relative flex items-center justify-between text-left ${
          error ? "border-[#F8AFAF]" : ""
        } ${selectedValue ? "text-[#F5F5F2]" : "text-[#73737A]"}`}
      >
        <span className="truncate pr-6">
          {selectedValue || "Select an option"}
        </span>
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 right-4 flex items-center text-[#A1A1AA] transition ${
            isOpen ? "rotate-180" : "rotate-0"
          }`}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block"
          >
            <path
              d="M3 5.25L7 9.25L11 5.25"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>
      {isOpen ? (
        <ul
          id={listboxId}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={`${name}-trigger`}
          ref={listboxRef}
          style={listboxStyle}
          className={`custom-dropdown-scroll fixed z-[70] overflow-y-auto overscroll-contain rounded-md border border-white/10 bg-[#111113] p-1 shadow-[0_20px_52px_rgba(0,0,0,0.42),0_0_24px_rgba(230,184,162,0.07)] ${
            hasOverflow ? "pr-2" : ""
          }`}
        >
          {options.map((option, index) => {
            const isSelected = option === selectedValue;
            const isHighlighted = index === highlightedIndex;

            return (
              <li
                key={option}
                id={`${listboxId}-${index}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => commitSelection(option)}
                className={`cursor-pointer rounded-md px-3 py-3 text-sm transition ${
                  isSelected
                    ? "bg-[#E6B8A2] text-[#0B0B0C]"
                    : isHighlighted
                      ? "bg-white/8 text-[#F5F5F2]"
                      : "text-[#D2D2CC]"
                }`}
              >
                {option}
              </li>
            );
          })}
        </ul>
      ) : null}
      <FieldError id={errorId} message={error} />
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p id={id} className="mt-2 text-sm font-medium text-[#F8AFAF]">
      {message}
    </p>
  );
}
