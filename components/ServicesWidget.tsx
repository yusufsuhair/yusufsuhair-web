"use client";

import type { ComponentType, CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Link2,
  MessageCircle,
  Minus,
  Send,
  Share2,
} from "lucide-react";
import {
  SiClaude,
  SiGooglegemini,
  SiN8N,
  SiOpenai,
  SiWhatsapp,
} from "react-icons/si";
import BioOpening from "@/components/BioOpening";

const mono = { fontFamily: "var(--font-jetbrains-mono), monospace" };

const WHATSAPP_NUMBER = "601123709141";
const SITE_URL = "https://yusufsuhair.xyz";
const YS_ACADEMY_URL = "https://www.ysacademy.my";
const MUDAHAI_URL = "https://mudahai.com";
const waLink = (message: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
const externalProps = (href: string) =>
  href.startsWith("http") ? { target: "_blank" as const, rel: "noopener noreferrer" } : {};

const getServiceUrl = (anchor: string) =>
  typeof window !== "undefined"
    ? `${window.location.origin}${window.location.pathname}#${anchor}`
    : `${SITE_URL}/services#${anchor}`;

const getShareText = (service: Service, url: string) => `${service.title} (${service.price})\n${url}`;

const getWhatsAppForwardHref = (service: Service, url: string) =>
  `https://wa.me/?text=${encodeURIComponent(getShareText(service, url))}`;

async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to a temporary textarea when Clipboard API access is blocked.
    }
  }
  if (typeof document === "undefined") return false;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  document.body.removeChild(textarea);
  return copied;
}

type Icon = ComponentType<{ size?: number; className?: string }>;

interface ServiceCta {
  label: string;
  href: string;
  Icon: Icon;
}

interface Service {
  id: string;
  anchor: string;
  title: string;
  qualifier?: string;
  description: string;
  price: string;
  Icon?: Icon;
  iconContainerClass?: string;
  renderIcon?: () => ReactNode;
  cta: ServiceCta;
  secondaryCta?: ServiceCta;
  details?: ReactNode;
}

interface PricingTier {
  name: string;
  price: string;
  pricePrefix?: string;
  priceCadence?: string;
  bestFor?: string;
  items: string[];
  note?: string;
  popular?: boolean;
  ctaMessage: string;
}

interface PricingGroup {
  title: string;
  tiers: PricingTier[];
}

const webDevTiers: PricingTier[] = [
  {
    name: "Landing Page",
    price: "RM2,000",
    priceCadence: "one-time",
    items: [
      "One-page design",
      "Custom UI/UX design",
      "Basic SEO",
      "No e-commerce",
      "No SSO / login systems",
      "No backend logic",
    ],
    ctaMessage: "Hi Yusuf, [YS-WEB] I'm interested in the Landing Page (RM2,000). Can you share more details?",
  },
  {
    name: "Custom Web Development",
    price: "Custom pricing",
    bestFor: "Projects that need more than a landing page.",
    items: [
      "Payment gateway integration",
      "Authentication / SSO",
      "Custom backend & database",
      "Multi-page or web app",
      "Web3, Smart Contract Integration",
      "Ongoing feature development",
    ],
    note: "Final pricing depends on project scope and integrations.",
    ctaMessage: "Hi Yusuf, [YS-WEB] I'm interested in Custom Web Development. Can you share more details?",
  },
];

const TierPrice = ({ tier, large = false }: { tier: PricingTier; large?: boolean }) => (
  <div>
    {tier.pricePrefix && (
      <span className="block text-[11px] text-zinc-500 mb-1.5" style={mono}>
        {tier.pricePrefix}
      </span>
    )}
    <span
      className={`${large ? "text-3xl md:text-4xl" : "text-[28px]"} leading-none font-semibold tracking-tight text-zinc-950`}
      style={mono}
    >
      {tier.price}
    </span>
    {tier.priceCadence && (
      <span className="ml-1.5 text-xs text-zinc-500" style={mono}>
        {tier.priceCadence}
      </span>
    )}
  </div>
);

const TierCta = ({ tier }: { tier: PricingTier }) => (
  <a
    href={waLink(tier.ctaMessage)}
    target="_blank"
    rel="noopener noreferrer"
    className={`mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors ${
      tier.popular
        ? "bg-blue-600 text-white hover:bg-blue-700"
        : "border border-zinc-300 text-zinc-700 hover:border-zinc-950 hover:text-zinc-950"
    }`}
  >
    Chat on WhatsApp
    <MessageCircle size={14} />
  </a>
);

const TierFeature = ({ item }: { item: string }) => {
  if (item.startsWith("Everything in")) {
    return <li className="text-xs font-semibold text-zinc-900 pb-0.5">{item}</li>;
  }
  const isExclusion = item.startsWith("No ");
  return (
    <li className="flex items-start gap-2 text-sm text-zinc-600">
      {isExclusion ? (
        <Minus size={14} className="text-zinc-500 shrink-0 mt-[3px]" />
      ) : (
        <Check size={14} className="text-blue-600 shrink-0 mt-[3px]" />
      )}
      {item}
    </li>
  );
};

const TierCard = ({ tier }: { tier: PricingTier }) => (
  <div
    className={`rounded-xl border bg-white p-6 h-full flex flex-col ${
      tier.popular
        ? "border-blue-600/70 ring-1 ring-blue-600/20 shadow-[0_12px_32px_rgba(37,99,235,0.10)]"
        : "border-zinc-200 shadow-sm"
    }`}
  >
    {tier.popular && (
      <span
        className="inline-flex self-start items-center rounded-full bg-blue-600 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white mb-3"
        style={mono}
      >
        Most Popular
      </span>
    )}
    <h5 className="font-semibold text-sm text-zinc-950">{tier.name}</h5>
    {tier.bestFor && (
      <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
        <span className="font-medium text-zinc-700">Best for:</span> {tier.bestFor}
      </p>
    )}

    <div className="mt-4 mb-5 pb-5 border-b border-zinc-100">
      <TierPrice tier={tier} />
    </div>

    <ul className="space-y-2 flex-1">
      {tier.items.map((item) => (
        <TierFeature key={item} item={item} />
      ))}
    </ul>

    {tier.note && (
      <p className="text-xs text-zinc-500 mt-4 pt-4 border-t border-zinc-100">{tier.note}</p>
    )}

    <TierCta tier={tier} />
  </div>
);

const WideTierCard = ({ tier }: { tier: PricingTier }) => (
  <div className="rounded-xl border border-zinc-200 bg-white shadow-sm p-6 md:p-7 flex flex-col md:flex-row gap-6 md:gap-10">
    <div className="shrink-0 md:w-72 flex flex-col">
      <h5 className="font-semibold text-sm text-zinc-950">{tier.name}</h5>
      {tier.bestFor && (
        <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
          <span className="font-medium text-zinc-700">Best for:</span> {tier.bestFor}
        </p>
      )}
      <div className="mt-4">
        <TierPrice tier={tier} large />
      </div>
      {tier.note && <p className="text-xs text-zinc-500 mt-3">{tier.note}</p>}
      <div className="mt-auto">
        <TierCta tier={tier} />
      </div>
    </div>

    <div className="flex-1 md:border-l md:border-zinc-100 md:pl-10">
      <p
        className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 mb-3"
        style={mono}
      >
        Topics covered
      </p>
      <div className="flex flex-wrap gap-2">
        {tier.items.map((item) => (
          <span
            key={item}
            className="text-xs text-zinc-600 border border-zinc-200 bg-zinc-50 rounded-full px-2.5 py-1"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  </div>
);

const PricingDetails = ({ groups }: { groups: PricingGroup[] }) => (
  <div className="space-y-8">
    {groups.map((group) => (
      <div key={group.title}>
        <h4
          className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 mb-4"
          style={mono}
        >
          {group.title}
        </h4>
        {group.tiers.length === 1 ? (
          <WideTierCard tier={group.tiers[0]} />
        ) : (
          <div
            className={`grid grid-cols-1 gap-4 items-stretch ${
              group.tiers.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
            }`}
          >
            {group.tiers.map((tier) => (
              <TierCard key={tier.name} tier={tier} />
            ))}
          </div>
        )}
      </div>
    ))}
  </div>
);

type AgentBadgeId = "hermes" | "chatgpt" | "gemini" | "claude" | "n8n" | "whatsapp";

type AgentBadge =
  | { name: string; img: string }
  | {
      name: string;
      Icon: ComponentType<{
        className?: string;
        style?: CSSProperties;
        "aria-hidden"?: boolean;
        focusable?: boolean | "false";
      }>;
      color: string;
      iconClass: string;
    };

const AGENT_BADGES: Record<AgentBadgeId, AgentBadge> = {
  hermes: { name: "Hermes", img: "/hermes-logo.webp" },
  chatgpt: { name: "ChatGPT", Icon: SiOpenai, color: "#09090b", iconClass: "w-[17px] h-[17px] md:w-[15px] md:h-[15px]" },
  gemini: { name: "Gemini", Icon: SiGooglegemini, color: "#4285F4", iconClass: "w-[17px] h-[17px] md:w-[15px] md:h-[15px]" },
  claude: { name: "Claude", Icon: SiClaude, color: "#D97757", iconClass: "w-[17px] h-[17px] md:w-[15px] md:h-[15px]" },
  n8n: { name: "n8n", Icon: SiN8N, color: "#EA4B71", iconClass: "w-[19px] h-[19px] md:w-[17px] md:h-[17px]" },
  whatsapp: { name: "WhatsApp", Icon: SiWhatsapp, color: "#25D366", iconClass: "w-[17px] h-[17px] md:w-[15px] md:h-[15px]" },
};

const AGENT_STACK_ROWS: Record<"audit" | "build", [AgentBadgeId[], AgentBadgeId[]]> = {
  audit: [
    ["chatgpt", "gemini", "claude"],
    ["hermes", "n8n", "whatsapp"],
  ],
  build: [
    ["hermes", "chatgpt", "gemini"],
    ["claude", "n8n", "whatsapp"],
  ],
};

const MEDALLION_Z = ["z-10", "z-20", "z-30"] as const;
const STACK_ROW_CLASSES = [
  "relative z-10 hover:z-30 flex items-center -space-x-2 pr-1.5 md:pr-1",
  "relative z-20 flex items-center -space-x-2 -mt-2 pl-1.5 md:pl-1",
] as const;

function AiAgentIconStack({ variant }: { variant: "audit" | "build" }) {
  return (
    <div
      role="img"
      aria-label="Hermes, ChatGPT, Gemini, Claude, n8n and WhatsApp"
      className="inline-flex flex-col items-center justify-center select-none"
    >
      {AGENT_STACK_ROWS[variant].map((row, rowIdx) => (
        <div key={rowIdx} className={STACK_ROW_CLASSES[rowIdx]}>
          {row.map((id, idx) => {
            const badge = AGENT_BADGES[id];
            return (
              <span
                key={id}
                title={badge.name}
                className={`${MEDALLION_Z[idx]} relative flex items-center justify-center w-9 h-9 md:w-8 md:h-8 rounded-full bg-white border border-zinc-200/90 ring-2 ring-[#f7f7f8] shadow-[0_1px_2px_rgba(9,9,11,0.08)] overflow-hidden transition-transform duration-200 ease-out hover:z-40 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0`}
              >
                {"img" in badge ? (
                  <img
                    src={badge.img}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top scale-105"
                  />
                ) : (
                  <badge.Icon
                    aria-hidden={true}
                    focusable={false}
                    className={badge.iconClass}
                    style={{ color: badge.color }}
                  />
                )}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

const coachingServices: Service[] = [
  {
    id: "01",
    anchor: "ys-academy",
    title: "YS Academy Weekly Live Cohort & Library",
    qualifier: "Learn to build apps, AI agents and automations from scratch",
    description: "Weekly Wednesday live workshops (Bahasa Malaysia), 25+ recorded sessions, templates and private Telegram community.",
    price: "RM100/mo · RM600/yr",
    renderIcon: () => (
      <img src="/ys-academy-crest.png" alt="" loading="lazy" decoding="async" className="w-12 h-12 md:w-14 md:h-14 object-contain" />
    ),
    cta: { label: "Join at ysacademy.my", href: `${YS_ACADEMY_URL}/#pricing`, Icon: ExternalLink },
  },
  {
    id: "02",
    anchor: "mentorship",
    title: "Monthly AI Mentorship",
    qualifier: "Ongoing 1-to-1 sessions, code reviews and direct support",
    description: "Structured monthly mentorship tiers (Lite RM2,000, Mentorship RM3,500, Intensive RM5,500) with YS Academy included while active.",
    price: "From RM2,000/mo",
    renderIcon: () => (
      <img src="/ys-academy-crest.png" alt="" loading="lazy" decoding="async" className="w-12 h-12 md:w-14 md:h-14 object-contain" />
    ),
    cta: { label: "Chat on WhatsApp", href: waLink("Hi Yusuf, [YSA-MENTOR] I'm interested in Monthly AI Mentorship (from RM2,000/mo). Can you share more details?"), Icon: MessageCircle },
    secondaryCta: { label: "Compare plans on ysacademy.my", href: `${YS_ACADEMY_URL}/#bimbingan-bulanan`, Icon: ExternalLink },
  },
  {
    id: "03",
    anchor: "coaching-1-to-1",
    title: "1-to-1 AI & Workflow Coaching",
    qualifier: "You know AI should be in your workflow and want hands-on guidance",
    description: "Private 60-minute session to map your project, debug code or architecture, and build step by step with me. Includes 1 month of YS Academy free.",
    price: "RM500/60 min",
    iconContainerClass: "flex items-center justify-start md:justify-center h-[68px] md:w-20 md:h-20 shrink-0",
    renderIcon: () => <AiAgentIconStack variant="build" />,
    cta: { label: "Book Session", href: waLink("Hi Yusuf, [YSA-1TO1] I'm interested in 1-to-1 AI & Workflow Coaching (RM500/60 min). Can you share more details?"), Icon: MessageCircle },
    secondaryCta: { label: "Details on ysacademy.my", href: `${YS_ACADEMY_URL}/#bimbingan-1-ke-1`, Icon: ExternalLink },
  },
  {
    id: "04",
    anchor: "hrd-corp",
    title: "HRD Corp Corporate Training",
    qualifier: "Upskill your company's team with 100% HRD Corp claimable programmes",
    description: "77 eTRiS-registered AI, automation and software engineering programmes delivered in partnership with AideaBig.",
    price: "100% HRD Corp Claimable",
    renderIcon: () => (
      <img src="/hrd-corp-logo-nobg.png" alt="HRD Corp" loading="lazy" decoding="async" className="w-14 h-14 md:w-16 md:h-16 object-contain" />
    ),
    cta: { label: "Select Programmes", href: `${YS_ACADEMY_URL}/latihan-korporat`, Icon: ExternalLink },
    secondaryCta: { label: "Ask on WhatsApp", href: waLink("Hi Yusuf, [YSA-HRDC] I'm interested in HRD Corp Corporate Training for our team."), Icon: MessageCircle },
  },
];

const developmentServices: Service[] = [
  {
    id: "01",
    anchor: "ai-workflow-audit",
    title: "AI Workflow Audit",
    qualifier: "Step 1: Find out where repetitive work is costing your business time and money",
    description: "Half-day workflow review, repetitive tasks mapped, estimated monthly RM saved and fixed quote for implementation. Full RM500 credited toward your build if you proceed.",
    price: "RM500 one-time",
    iconContainerClass: "flex items-center justify-start md:justify-center h-[68px] md:w-20 md:h-20 shrink-0",
    renderIcon: () => <AiAgentIconStack variant="audit" />,
    cta: { label: "Book Audit", href: waLink("Hi Yusuf, [MDAI-AUDIT] I'd like to book a MudahAI AI Workflow Audit (RM500). Can you share the next steps?"), Icon: MessageCircle },
    secondaryCta: { label: "Details on mudahai.com", href: `${MUDAHAI_URL}/#pricing`, Icon: ExternalLink },
  },
  {
    id: "02",
    anchor: "ai-agent-build",
    title: "AI Agent Build & Managed Operations",
    qualifier: "Step 2: WhatsApp bookings, reminders and follow-ups built and maintained for you",
    description: "Official WhatsApp Business API setup, booking and no-show workflows, calendar/system integration and hard-coded human escalation, plus Managed AI Operations from RM400/mo.",
    price: "RM3,000 to RM8,000",
    iconContainerClass: "flex items-center justify-start md:justify-center h-[68px] md:w-20 md:h-20 shrink-0",
    renderIcon: () => <AiAgentIconStack variant="build" />,
    cta: { label: "Get Quote", href: waLink("Hi Yusuf, [MDAI-BUILD] I'm interested in a MudahAI AI Agent Build (RM3,000 to RM8,000). Can you share the next steps?"), Icon: MessageCircle },
    secondaryCta: { label: "Details on mudahai.com", href: `${MUDAHAI_URL}/#pricing`, Icon: ExternalLink },
  },
  {
    id: "03",
    anchor: "web",
    title: "Web Development",
    description: "Landing pages and custom web platforms, including payment gateways, authentication and backend logic.",
    price: "Starting from RM2,000",
    renderIcon: () => (
      <img src="/projects/ys-academy-og-v2-480.webp" alt="" loading="lazy" decoding="async" className="w-16 h-12 md:w-20 md:h-[60px] rounded-md border border-zinc-300 object-cover object-top" />
    ),
    cta: { label: "Get Quote", href: waLink("Hi Yusuf, [YS-WEB] I'm interested in Web Development (Starting from RM2,000). Can you share more details?"), Icon: MessageCircle },
    secondaryCta: { label: "Details on mudahai.com", href: `${MUDAHAI_URL}/#web-development`, Icon: ExternalLink },
    details: <PricingDetails groups={[{ title: "Web Development Pricing", tiers: webDevTiers }]} />,
  },
  {
    id: "04",
    anchor: "mobile-app",
    title: "Mobile App Development",
    description: "Native and cross-platform apps (Flutter, Kotlin, Java) from idea to App Store and Google Play launch.",
    price: "Starting from RM3,000",
    renderIcon: () => (
      <div className="flex items-center gap-2.5">
        <img src="/appstore-logo.png" alt="App Store" loading="lazy" decoding="async" className="w-8 h-8 md:w-9 md:h-9 object-contain" />
        <img src="/playstore-logo.png" alt="Play Store" loading="lazy" decoding="async" className="w-8 h-8 md:w-9 md:h-9 object-contain" />
      </div>
    ),
    cta: { label: "Get Quote", href: waLink("Hi Yusuf, [YS-APP] I'm interested in Mobile App Development (Starting from RM3,000). Can you share more details?"), Icon: MessageCircle },
    secondaryCta: { label: "Details on mudahai.com", href: `${MUDAHAI_URL}/#web-development`, Icon: ExternalLink },
  },
];

interface ServiceBrand {
  kicker: string;
  tagline: string;
  logo: string;
  linkLabel: string;
  href: string;
}

interface ServiceSection {
  id: string;
  title: string;
  brand: ServiceBrand;
  services: Service[];
}

const serviceSections: ServiceSection[] = [
  {
    id: "coaching",
    title: "Learn & Train Your Team: YS Academy",
    brand: {
      kicker: "DIY & Team Training",
      tagline: "Weekly workshops, 1-to-1 coaching, monthly mentorship and HRD Corp corporate training.",
      logo: "/ys-academy-crest.png",
      linkLabel: "Visit ysacademy.my",
      href: YS_ACADEMY_URL,
    },
    services: coachingServices,
  },
  {
    id: "development",
    title: "Done-For-You Builds: MudahAI",
    brand: {
      kicker: "Done-For-You Systems",
      tagline: "Workflow audits, WhatsApp AI agents, custom web platforms and mobile apps built for you.",
      logo: "/mudahai-logo-black-nobg.png",
      linkLabel: "Visit mudahai.com",
      href: MUDAHAI_URL,
    },
    services: developmentServices,
  },
];

export default function ServicesWidget() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [highlightedAnchor, setHighlightedAnchor] = useState<string | null>(null);
  const [copiedState, setCopiedState] = useState<{ anchor: string; mode: "link" | "message" } | null>(null);
  const [openShareAnchor, setOpenShareAnchor] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const copyTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (openShareAnchor === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenShareAnchor(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [openShareAnchor]);

  useEffect(() => {
    let focusTimer: number | undefined;
    let rafId: number | undefined;

    const openServiceFromHash = () => {
      const rawHash = window.location.hash.slice(1);
      let anchor = "";
      if (rawHash) {
        try {
          anchor = decodeURIComponent(rawHash);
        } catch {
          anchor = rawHash;
        }
      } else {
        anchor = new URLSearchParams(window.location.search).get("service") ?? "";
      }

      const match = serviceSections
        .flatMap((section) =>
          section.services.map((service) => ({ sectionId: section.id, service })),
        )
        .find(({ service }) => service.anchor === anchor);

      if (!match) {
        setHighlightedAnchor(null);
        return;
      }

      setHighlightedAnchor(match.service.anchor);
      if (match.service.details) {
        setExpandedId(`${match.sectionId}-${match.service.id}`);
      }

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (rafId !== undefined) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        document.getElementById(match.service.anchor)?.scrollIntoView({
          behavior: prefersReduced ? "auto" : "smooth",
          block: "start",
        });
      });

      window.clearTimeout(focusTimer);
      focusTimer = window.setTimeout(() => {
        const target = document.getElementById(match.service.anchor);
        target?.scrollIntoView({ behavior: "auto", block: "start" });
        target?.focus({ preventScroll: true });
      }, match.service.details ? 360 : 220);
    };

    openServiceFromHash();
    window.addEventListener("hashchange", openServiceFromHash);

    return () => {
      if (rafId !== undefined) window.cancelAnimationFrame(rafId);
      window.clearTimeout(focusTimer);
      window.removeEventListener("hashchange", openServiceFromHash);
    };
  }, []);

  const copyWithFeedback = async (service: Service, mode: "link" | "message") => {
    const url = getServiceUrl(service.anchor);
    const text = mode === "link" ? url : getShareText(service, url);
    const copied = await copyToClipboard(text);
    if (!copied) return;
    window.clearTimeout(copyTimerRef.current);
    setCopiedState({ anchor: service.anchor, mode });
    setLiveAnnouncement(
      mode === "link"
        ? `Link copied for ${service.title}`
        : `Share message copied for ${service.title}`,
    );
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedState(null);
    }, 2000);
  };

  const handleShare = async (service: Service) => {
    const url = getServiceUrl(service.anchor);
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${service.title} | Yusuf Suhair`,
          text: `${service.title} (${service.price})`,
          url,
        });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    setOpenShareAnchor((prev) => (prev === service.anchor ? null : service.anchor));
  };

  return (
    <section className="relative bg-transparent text-zinc-900">
      <span className="sr-only" role="status" aria-live="polite">
        {liveAnnouncement}
      </span>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">

        {/* Profile */}
        <motion.header
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col md:flex-row items-center justify-center gap-7 md:gap-10 pb-14 mb-14 border-b border-zinc-200 text-center md:text-left"
        >
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-lg overflow-hidden border border-zinc-200 shrink-0 bg-white">
            <img
              src="/hero/hero1.webp"
              alt="Yusuf Suhair"
              className="w-full h-full object-cover object-top"
            />
          </div>

          <div className="flex flex-col items-center md:items-start">
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-zinc-950">
              Yusuf Suhair
            </h1>
            <p className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 mt-2.5" style={mono}>
              Software Engineer · AI Agent Builder · Founder, YS Academy &amp; MudahAI
            </p>
            <p className="text-zinc-600 text-sm md:text-base mt-5 max-w-[540px] leading-relaxed">
              <BioOpening linkClassName="text-zinc-900 underline decoration-zinc-400 underline-offset-4 hover:decoration-zinc-900" />{" "}
              Through YS Academy, I teach people to build apps with AI,
              create AI agents and automate workflows. Through MudahAI, I build and maintain
              production AI systems, websites and mobile apps for businesses.
            </p>
          </div>
        </motion.header>

        {/* Section jump-nav */}
        <motion.nav
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
          className="flex flex-wrap items-center gap-x-8 gap-y-3 -mt-6 mb-12"
        >
          <span className="text-[11px] uppercase tracking-[0.12em] text-zinc-500" style={mono}>
            Jump to
          </span>
          {serviceSections.map((section, index) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="group inline-flex min-h-11 items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 hover:text-zinc-950 transition-colors"
              style={mono}
            >
              <span className="text-zinc-500 group-hover:text-blue-600 transition-colors">
                0{index + 1}
              </span>
              {section.title}
            </a>
          ))}
        </motion.nav>

        {/* Master Rate Card sections */}
        <div className="pb-20 space-y-14">
          {serviceSections.map((section, sectionIndex) => (
            <div key={section.id} id={section.id} className="scroll-mt-24">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-sm mb-2">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-lg border border-zinc-200 bg-zinc-50 shrink-0 overflow-hidden">
                    <img
                      src={section.brand.logo}
                      alt=""
                      className="w-9 h-9 sm:w-10 sm:h-10 object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-600" style={mono}>
                      0{sectionIndex + 1} · {section.brand.kicker}
                    </span>
                    <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-zinc-950 mt-0.5">
                      {section.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-600 mt-1">
                      {section.brand.tagline}
                    </p>
                  </div>
                </div>
                <a
                  href={section.brand.href}
                  {...externalProps(section.brand.href)}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-4 text-xs font-medium text-zinc-700 hover:border-zinc-950 hover:text-zinc-950 transition-colors"
                  style={mono}
                >
                  {section.brand.linkLabel}
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>

              <div>
                {section.services.map((service, index) => {
                  const key = `${section.id}-${service.id}`;
                  const isExpanded = expandedId === key;
                  const isHighlighted = highlightedAnchor === service.anchor;
                  const isLinkCopied =
                    copiedState?.anchor === service.anchor && copiedState.mode === "link";
                  const isMessageCopied =
                    copiedState?.anchor === service.anchor && copiedState.mode === "message";
                  const isShareOpen = openShareAnchor === service.anchor;
                  const panelId = `pricing-${section.id}-${service.id}`;
                  return (
                    <motion.div
                      key={key}
                      id={service.anchor}
                      tabIndex={-1}
                      initial={{ opacity: 0, y: 12 }}
                      animate={isHighlighted ? { opacity: 1, y: 0 } : undefined}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-60px" }}
                      transition={{ duration: 0.35, ease: "easeOut", delay: index * 0.05 }}
                      className={`scroll-mt-28 py-7 border-b border-zinc-200 outline-none transition-colors target:rounded-xl target:bg-blue-50/70 target:ring-1 target:ring-inset target:ring-blue-200 target:-mx-3 target:px-3 sm:target:-mx-4 sm:target:px-4 ${
                        isHighlighted
                          ? "rounded-xl bg-blue-50/70 ring-1 ring-inset ring-blue-200 -mx-3 px-3 sm:-mx-4 sm:px-4"
                          : ""
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
                        <div className={service.iconContainerClass ?? "flex items-center justify-center w-16 h-16 md:w-20 md:h-20 shrink-0 text-zinc-500"}>
                          {service.renderIcon ? service.renderIcon() : service.Icon && <service.Icon size={38} />}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-sm text-zinc-950">{service.title}</h3>
                          {service.qualifier && (
                            <p className="text-xs font-medium text-blue-600 mt-1">{service.qualifier}</p>
                          )}
                          <p className="text-sm text-zinc-600 mt-1 leading-relaxed">{service.description}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                            <button
                              type="button"
                              aria-label={`Copy link to ${service.title}`}
                              onClick={() => copyWithFeedback(service, "link")}
                              className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
                            >
                              {isLinkCopied ? (
                                <>
                                  <Check size={13} className="text-emerald-600" aria-hidden="true" />
                                  Link copied
                                </>
                              ) : (
                                <>
                                  <Link2 size={13} aria-hidden="true" />
                                  Copy link
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              aria-label={`Share ${service.title}`}
                              aria-expanded={isShareOpen}
                              onClick={() => handleShare(service)}
                              className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
                            >
                              <Share2 size={13} aria-hidden="true" />
                              Share
                            </button>
                          </div>
                          {isShareOpen && (
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <a
                                href={getWhatsAppForwardHref(service, getServiceUrl(service.anchor))}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setOpenShareAnchor(null)}
                                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:border-zinc-950 hover:text-zinc-950 transition-colors"
                              >
                                <Send size={12} aria-hidden="true" />
                                Forward on WhatsApp
                              </a>
                              <button
                                type="button"
                                onClick={() => copyWithFeedback(service, "message")}
                                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:border-zinc-950 hover:text-zinc-950 transition-colors cursor-pointer"
                              >
                                {isMessageCopied ? (
                                  <>
                                    <Check size={12} className="text-emerald-600" aria-hidden="true" />
                                    Message copied
                                  </>
                                ) : (
                                  <>
                                    <Copy size={12} aria-hidden="true" />
                                    Copy message
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center md:flex-col md:items-end justify-between gap-3 shrink-0 w-full md:w-auto md:text-right">
                          <span className="text-base md:text-lg font-semibold text-zinc-950" style={mono}>
                            {service.price}
                          </span>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 md:flex-col md:items-end md:gap-1">
                            <a
                              href={service.cta.href}
                              {...externalProps(service.cta.href)}
                              className="inline-flex min-h-11 items-center justify-center gap-2 bg-zinc-950 text-white text-sm font-medium px-4 rounded-full hover:bg-zinc-800 transition-colors"
                            >
                              {service.cta.label}
                              <service.cta.Icon size={14} aria-hidden="true" />
                            </a>
                            {service.secondaryCta && (
                              <a
                                href={service.secondaryCta.href}
                                {...externalProps(service.secondaryCta.href)}
                                className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-zinc-600 underline decoration-zinc-400 underline-offset-4 hover:text-zinc-950 hover:decoration-zinc-950 transition-colors"
                              >
                                {service.secondaryCta.label}
                                <service.secondaryCta.Icon size={12} aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>

                      {service.details && (
                        <>
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : key)}
                            aria-expanded={isExpanded}
                            aria-controls={panelId}
                            className="mt-5 md:ml-28 inline-flex min-h-11 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 text-xs font-medium text-zinc-600 hover:border-zinc-400 hover:text-zinc-950 transition-colors"
                            style={mono}
                          >
                            {isExpanded ? "Hide full pricing details" : "View full pricing details"}
                            <motion.span animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                              <ChevronDown size={14} />
                            </motion.span>
                          </button>

                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                id={panelId}
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3, ease: "easeInOut" }}
                                className="block overflow-hidden"
                              >
                                <div className="mt-5 pt-6 md:ml-28 border-t border-zinc-200">
                                  {service.details}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Closing fallback card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="rounded-2xl border border-zinc-200 bg-white p-8 md:p-10 text-center shadow-sm"
          >
            <h3 className="text-lg md:text-xl font-semibold tracking-tight text-zinc-950">
              Not sure which one fits?
            </h3>
            <p className="text-sm text-zinc-600 mt-2 max-w-md mx-auto leading-relaxed">
              Tell me about your project or goals, and I&apos;ll point you to the right setup, class or plan.
            </p>
            <a
              href={waLink("Hi Yusuf, I'm not sure which service fits my needs. Can you help me decide?")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 bg-zinc-950 text-white text-sm font-medium px-5 rounded-full hover:bg-zinc-800 transition-colors"
            >
              Chat with me
              <MessageCircle size={14} />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
