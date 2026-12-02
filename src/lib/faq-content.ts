type FaqLink = {
  label: string;
  href: `/${string}`;
};

type FaqQuestion = {
  id: string;
  question: string;
  paragraphs: readonly string[];
  points?: readonly { label: string; text: string }[];
  links?: readonly FaqLink[];
};

type FaqCategory = {
  id: string;
  title: string;
  questions: readonly FaqQuestion[];
};

export const faqCategories: readonly FaqCategory[] = [
  {
    id: "getting-started",
    title: "Getting Started",
    questions: [
      {
        id: "who-we-work-with",
        question: "What kinds of businesses do you work with?",
        paragraphs: [
          "We work with businesses and independent professionals who want a website that reflects how they work and makes it easy for customers to take the next step. Our projects span real estate, local services, live music, and education.",
        ],
        links: [{ label: "Explore our work", href: "/projects" }],
      },
      {
        id: "process-and-timeline",
        question: "What does the process look like, and how long does it take?",
        paragraphs: [
          "You work directly with Trey. We start with your goals and audience, agree on the pages and features, and share a working version for review before launch. Then we test key actions like sending an inquiry and connect your domain.",
          "The timeline depends on the size of the project, what content is ready, and any tools we need to connect. Your proposal sets out the timeline and what we’ll need from you before work starts.",
        ],
      },
      {
        id: "existing-website",
        question: "Can you improve or redesign my existing site?",
        paragraphs: [
          "Yes. A refresh can improve the parts you want to keep, such as a page layout or the mobile experience. If the site needs a deeper redesign or a move to a different platform, we’ll discuss what content, links, and tools need to carry over.",
        ],
      },
    ],
  },
  {
    id: "website-design-and-development",
    title: "Website Design & Development",
    questions: [
      {
        id: "custom-versus-website-builders",
        question: "How does a custom build compare with Wix or Squarespace?",
        paragraphs: [
          "Wix and Squarespace are good options if you prefer to build or manage your own site. They give you hosting and tools to work with. At Treydmark, you work directly with a professional who plans and builds the site around your business. With a care plan, we also handle routine technical work and make the updates your plan covers.",
        ],
      },
      {
        id: "mobile-design",
        question: "Will my website work on phones and tablets?",
        paragraphs: [
          "Yes. We design websites to adapt to different screen sizes and test key pages and interactions before launch, so customers can read, navigate, and get in touch on the device they’re using.",
        ],
      },
      {
        id: "search-foundations",
        question: "Is SEO included?",
        paragraphs: [
          "Website builds include search foundations such as page titles, descriptions, and settings that help search engines find the right pages. Growth Care and Development Partnership can include ongoing SEO work within the scope we agree on. Search rankings aren’t guaranteed.",
        ],
      },
      {
        id: "project-refinements",
        question: "Can I request changes during the build?",
        paragraphs: [
          "Yes. Reasonable refinements within the agreed scope are included. If you decide to add a page, introduce a feature, or take the design in a new direction, we’ll explain what changes and send a separate estimate for your approval before we start that work.",
        ],
      },
    ],
  },
  {
    id: "pricing-and-payments",
    title: "Pricing & Payments",
    questions: [
      {
        id: "website-cost",
        question: "How much does a website cost?",
        paragraphs: [
          "A focused Starter Site starts at $2,000. The scope depends on the pages, content, and features you need. Your proposal spells out what’s included, what you’ll provide, and the total project fee before work begins. Ongoing care is priced separately.",
        ],
        links: [{ label: "View current starting prices", href: "/#pricing" }],
      },
      {
        id: "payment-milestones",
        question: "How do project payments work?",
        paragraphs: [],
        points: [
          { label: "Under $5,000", text: "50% upfront and 50% before launch." },
          { label: "$5,000 and above", text: "50% upfront, 30% when you approve the preview site, and 20% before launch." },
        ],
      },
      {
        id: "integrations-and-extra-costs",
        question: "Can you connect booking or payment tools? Do they cost extra?",
        paragraphs: [
          "We can discuss which booking, payment, or other tools fit your workflow and include agreed integrations in the project scope. Providers may charge separately for subscriptions, business email, or payment processing.",
          "If a tool costs extra or requires a separate account, even a free one, we’ll explain why it’s needed and get your approval before adding it.",
        ],
      },
    ],
  },
  {
    id: "ongoing-website-care",
    title: "Ongoing Website Care",
    questions: [
      {
        id: "managed-care-value",
        question: "What does a care plan cover, and when do I need one?",
        paragraphs: [
          "Care gives you someone to handle routine site maintenance and make the updates covered by your plan. Managed care includes standard hosting and standard inquiry email delivery, so your website can send form submissions to your inbox.",
          "New sites that Treydmark hosts and manages need a paid care plan so there’s someone responsible for keeping the site running. If you’d rather manage hosting yourself or work with another provider, we can plan a handoff.",
        ],
      },
      {
        id: "care-plan-differences",
        question: "How do the care plans differ?",
        paragraphs: [
          "The plans differ in the type of work they cover. We agree on priorities and schedule requests based on scope and complexity.",
        ],
        points: [
          { label: "Essential Care", text: "Routine maintenance and small updates to existing content, like replacing a photo, correcting a phone number, or updating a link." },
          { label: "Growth Care", text: "Incremental layout and content changes, analytics review, ongoing on-page SEO, and limited feature improvements, such as adjusting an existing inquiry form." },
          { label: "Development Partnership", text: "Ongoing custom development, larger improvements, and deeper SEO and strategy, based on the plan we agree on together." },
        ],
      },
      {
        id: "care-billing",
        question: "When does care billing begin?",
        paragraphs: [
          "Care starts at launch. For a mid-month launch, the rest of that month is included at no charge, and paid billing starts on the first of the following month. Your care agreement confirms the first payment date.",
          "The initial commitment is three paid months. You can pay monthly on the first or pay for all three months upfront. After the initial term, care renews monthly and billing continues on the first.",
        ],
      },
      {
        id: "request-support",
        question: "How do I request support or an update?",
        paragraphs: [
          "Start by emailing what you’d like changed or what isn’t working. For Growth Care and Development Partnership, you can also reach us directly by phone or schedule a call. We share those contact details when we set up your plan.",
          "Our first-response targets are 3 business days for Essential Care, 2 for Growth Care, and 1 for Development Partnership, which has priority email support. The first reply acknowledges the request. We’ll confirm timing once we understand the work.",
        ],
      },
      {
        id: "post-launch-defects",
        question: "What if something doesn’t work after launch?",
        paragraphs: [
          "For 30 days after launch, we fix defects in the agreed functionality we delivered at no additional charge. If you have an active care plan, the technical support it covers continues after that. New requests and issues with outside tools are reviewed under your plan or scoped separately.",
        ],
      },
    ],
  },
  {
    id: "hosting-and-ownership",
    title: "Hosting & Ownership",
    questions: [
      {
        id: "website-ownership",
        question: "Do I own my site, and can I host it elsewhere?",
        paragraphs: [
          "Your website is yours. You can use your own hosting or work with another provider. If you move away from our managed hosting, we can provide your site’s source code so you can make the switch. If you’d like us to migrate or deploy it for you, we can quote that work separately.",
        ],
      },
      {
        id: "domain-ownership",
        question: "Do I need to buy my own domain?",
        paragraphs: [
          "Yes. Buy and renew your domain in your own registrar account so you stay in control of it. If you already have a domain, you can keep it. We’ll configure the website connection at launch.",
        ],
      },
      {
        id: "cancel-care",
        question: "What happens if I cancel my care plan?",
        paragraphs: [
          "Give 30 days’ written notice. You can give notice during the initial three-month commitment, but the plan won’t end before that term is complete. We continue hosting and applicable support through the agreed end date.",
          "We can provide the source code for your next provider. Once care ends, you’re responsible for arranging and paying for hosting and managing the site yourself or through another provider. We can quote migration or deployment help separately. It’s best to plan the move before your care ends.",
        ],
      },
    ],
  },
];
