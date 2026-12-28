// Local experiment only. No Google SDK, network, cookies or production route binding.
type PilotEvent = {
  name: "generate_lead" | "inquiry_cta_click" | "email_click" | "phone_click";
  params: { form_id: "studio_inquiry" };
};

export function createPilot(consent: () => boolean = () => false) {
  const events: PilotEvent[] = [];
  const receipts = new Set<string>();

  function record(name: PilotEvent["name"]) {
    events.push({ name, params: { form_id: "studio_inquiry" } });
  }

  return {
    events,
    onAcceptedInquiry(receiptId: string) {
      // Receipts are only for local replay protection, never event parameters.
      if (!consent() || !receiptId || receipts.has(receiptId)) return;
      receipts.add(receiptId);
      record("generate_lead");
    },
    onLink(href: string) {
      if (!consent()) return;
      if (href === "/#contact" || href === "#contact") record("inquiry_cta_click");
      else if (href.startsWith("mailto:")) record("email_click");
      else if (href.startsWith("tel:")) record("phone_click");
    },
  };
}
