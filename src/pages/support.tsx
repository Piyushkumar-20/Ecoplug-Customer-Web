import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  FileText,
  Mail,
  MessageCircle,
  Phone,
  ReceiptText,
  Shield,
  ShieldCheck,
  Trash2,
  WalletCards,
} from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toaster } from "@/components/ui/sonner";

type SupportScreen =
  | "help"
  | "faq"
  | "privacy"
  | "refund-new"
  | "refund-history";

type FaqCategory = "wallet" | "account" | "charging";

type RefundDetails = {
  amount: string;
  accountHolder: string;
  bankName: string;
  accountNumber: string;
  confirmAccountNumber: string;
  ifsc: string;
};

type RefundField = keyof RefundDetails;
type RefundErrors = Partial<Record<RefundField, string>>;

const availableRefundBalance = 0;

const faqCategories: { id: FaqCategory; label: string }[] = [
  { id: "wallet", label: "Wallet & Payments" },
  { id: "account", label: "Profile & Accounts" },
  { id: "charging", label: "Charging Sessions" },
];

const faqContent: Record<
  FaqCategory,
  {
    title: string;
    questions: { question: string; answer: string }[];
  }
> = {
  wallet: {
    title: "Wallet & Payments",
    questions: [
      {
        question: "How do I add money to my wallet?",
        answer:
          'Go to the Wallet section, tap "Add Balance", select your payment method, enter the amount, and confirm the transaction.',
      },
      {
        question: "Why is my transaction pending?",
        answer:
          "Transactions may be pending due to network issues or bank verification. Most transactions complete within 30 minutes. If it takes longer, contact support.",
      },
      {
        question: "How to check my wallet balance?",
        answer:
          "Your wallet balance is displayed on the Wallet screen. You can also see it on your profile page.",
      },
      {
        question: "What are the wallet transaction limits?",
        answer:
          "Transaction limits may vary based on your account type and verification status. Please check the app for your current limits or contact support for specific details.",
      },
      {
        question: "How to link my bank account to the wallet?",
        answer:
          "Go to Wallet > Payment Methods > Add Bank Account and follow the instructions to securely link your account.",
      },
      {
        question: "How do I request a refund for a failed transaction?",
        answer:
          'To request a refund, go to the Wallet section, find the failed transaction in your transaction history, tap on it, and select "Request Refund". Follow the on-screen instructions to complete the process, or visit the Refund section in Help & Support.',
      },
    ],
  },
  account: {
    title: "Profile & Accounts",
    questions: [
      {
        question: "How do I update my profile information?",
        answer:
          "Go to Profile > Edit Profile to update your personal information, including name, email, and phone number.",
      },
      {
        question: "How to change my password?",
        answer:
          "Go to Profile > Security > Change Password. You'll need to enter your current password and then set a new one.",
      },
      {
        question: "Can I have multiple vehicles in my profile?",
        answer:
          "Yes, you can add multiple vehicles. Go to Profile > My Vehicles > Add Vehicle and enter the required details.",
      },
      {
        question: "How to delete my account?",
        answer:
          "Go to Profile > Privacy Settings > Delete Account. Note that this action is permanent and will erase all your data.",
      },
      {
        question: "How is my data protected?",
        answer:
          "We use industry-standard encryption to protect your personal and payment information. Read our Privacy Policy for more details.",
      },
    ],
  },
  charging: {
    title: "Charging Sessions",
    questions: [
      {
        question: "How do I start a charging session?",
        answer:
          "To start a charging session, locate a station on the map, tap on it, and follow the on-screen instructions. You can pay using the app wallet or RFID card.",
      },
      {
        question: "What types of connectors are supported?",
        answer:
          "We support Type 2, CCS2, CHAdeMO, and GB/T connectors. The app shows which connectors are available at each station.",
      },
      {
        question: "How can I find the nearest charging station?",
        answer:
          "Open the app and use the map view to see all nearby stations. You can filter by connector type, availability, and distance.",
      },
      {
        question: "What should I do if a station is not working?",
        answer:
          'Please report non-working stations through the app by selecting the station and using "Report Issue". Include the relevant station details. Our team will address it promptly.',
      },
      {
        question: "How long does a typical charging session take?",
        answer:
          "Charging time varies based on your vehicle's battery capacity, current charge level, and the charger's power output. Fast chargers may take 30–90 minutes for significant charging, while slower chargers may take several hours.",
      },
    ],
  },
};

const legalPages: {
  title: string;
  description: string;
  href: string;
  icon: typeof Shield;
  iconClass: string;
}[] = [
  {
    title: "Privacy Policy",
    description: "Read our privacy policy.",
    href: "https://www.ecoplug.in/privacy_policy.html",
    icon: Shield,
    iconClass:
      "bg-[var(--ep-primary-soft)] text-[var(--ep-connector-filter-icon)]",
  },
  {
    title: "Terms and Conditions",
    description: "Read our terms and conditions.",
    href: "https://www.ecoplug.in/termsandcondition.html",
    icon: FileText,
    iconClass: "bg-[var(--ep-warning-soft)] text-[var(--ep-warning)]",
  },
  {
    title: "Refund Policy",
    description: "Read our refund policy.",
    href: "https://www.ecoplug.in/return_refund_policy.php",
    icon: ReceiptText,
    iconClass: "bg-[var(--ep-success-soft)] text-[var(--ep-success)]",
  },
];

const refundPolicyCopy = {
  en: {
    description:
      "Your remaining verified balance will be refunded to your bank account after a 2% + ₹10 processing fee. Please check your bank details carefully. Refunds take 5–7 business days.",
    feeLabel: "Processing fee",
    timeLabel: "Processing time",
    processingTime: "5–7 business days",
    consent: "I agree to the 2% + ₹10 deduction fee and refund policy.",
  },
  hi: {
    description:
      "आपकी शेष सत्यापित राशि 2% + ₹10 प्रसंस्करण शुल्क के बाद आपके बैंक खाते में वापस कर दी जाएगी। कृपया अपने बैंक विवरण सावधानीपूर्वक जांचें। रिफंड में 5–7 कार्य दिवस लगते हैं।",
    feeLabel: "प्रसंस्करण शुल्क",
    timeLabel: "प्रसंस्करण समय",
    processingTime: "5–7 कार्य दिवस",
    consent: "मैं 2% + ₹10 कटौती शुल्क और रिफंड नीति से सहमत हूं।",
  },
} as const;

const inputClass =
  "h-12 w-full rounded-lg border-[var(--ep-border-strong)] bg-[var(--ep-bg-card)] px-3 text-[length:var(--ep-text-sm)] text-[var(--ep-text-primary)] shadow-none placeholder:text-[var(--ep-text-muted)] focus-visible:border-[var(--ep-focus-ring)] focus-visible:ring-[var(--ep-focus-ring)]";

function PageHeading({
  title,
  description,
  onBack,
  backLabel,
  inlineBack = false,
}: {
  title: string;
  description: string;
  onBack?: () => void;
  backLabel?: string;
  inlineBack?: boolean;
}) {
  const visibleBackLabel = inlineBack ? "" : (backLabel ?? "Help & Support");
  const backButton = onBack && (
    <button
      type="button"
      onClick={onBack}
      aria-label={visibleBackLabel || "Go back"}
      className={
        inlineBack
          ? "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[var(--ep-text-primary)] hover:bg-[var(--ep-bg-surface-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ep-focus-ring)]"
          : "mb-3 inline-flex min-h-9 items-center gap-2 rounded-lg pr-2 text-[length:var(--ep-text-sm)] font-medium text-[var(--ep-text-secondary)] hover:text-[var(--ep-text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--ep-focus-ring)]"
      }
    >
      <ArrowLeft
        aria-hidden="true"
        className={inlineBack ? "size-5" : "size-4"}
      />
      {visibleBackLabel && <span>{visibleBackLabel}</span>}
    </button>
  );
  const heading = (
    <h1
      className="min-w-0 flex-1 text-[length:var(--ep-text-lg)] leading-6 font-semibold text-[var(--ep-text-primary)]"
    >
      {title}
    </h1>
  );

  return (
    <header className={inlineBack ? "mb-3" : "mb-5"}>
      {inlineBack ? (
        <div className="mb-1 flex min-w-0 items-center gap-2">
          {backButton}
          {heading}
        </div>
      ) : (
        <>
          {backButton}
          {heading}
        </>
      )}
      <p
        className={
          inlineBack
            ? "mt-1 text-[length:var(--ep-text-xs)] leading-4 text-[var(--ep-text-secondary)]"
            : "mt-1 text-[length:var(--ep-text-sm)] leading-[var(--ep-leading-sm)] text-[var(--ep-text-secondary)]"
        }
      >
        {description}
      </p>
    </header>
  );
}

function SectionCard({
  title,
  description,
  children,
  compact = false,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <section
      className={
        compact
          ? "rounded-xl border border-[var(--ep-border)] bg-[var(--ep-bg-card)] p-3 shadow-[var(--ep-shadow-sm)]"
          : "rounded-2xl border border-[var(--ep-border)] bg-[var(--ep-bg-card)] p-4 shadow-[var(--ep-shadow-sm)] sm:p-5"
      }
    >
      <div className={compact ? "mb-2" : "mb-4"}>
        <h2
          className={
            compact
              ? "text-[length:var(--ep-text-sm)] leading-5 font-semibold text-[var(--ep-text-primary)]"
              : "text-[length:var(--ep-text-lg)] leading-[var(--ep-leading-lg)] font-semibold text-[var(--ep-text-primary)]"
          }
        >
          {title}
        </h2>
        {description && (
          <p
            className={
              compact
                ? "mt-0.5 text-[length:var(--ep-text-xs)] leading-4 text-[var(--ep-text-secondary)]"
                : "mt-1 text-[length:var(--ep-text-sm)] leading-[var(--ep-leading-sm)] text-[var(--ep-text-secondary)]"
            }
          >
            {description}
          </p>
        )}
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  id,
  error,
  ...props
}: React.ComponentProps<typeof Input> & {
  label: string;
  id: string;
  error?: string;
}) {
  return (
    <label htmlFor={id} className="block min-w-0">
      <span className="mb-1.5 block text-[length:var(--ep-text-sm)] leading-5 font-medium text-[var(--ep-text-primary)]">
        {label}
      </span>
      <Input
        id={id}
        className={inputClass}
        {...props}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <span
          id={`${id}-error`}
          role="alert"
          className="mt-1 block text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] text-[var(--ep-error)]"
        >
          {error}
        </span>
      )}
    </label>
  );
}

function SupportOption({
  icon: Icon,
  title,
  description,
  action,
  meta,
  metaClass,
  iconClass,
  href,
  onClick,
}: {
  icon: typeof Phone;
  title: string;
  description: string;
  action: string;
  meta: string;
  metaClass?: string;
  iconClass: string;
  href?: string;
  onClick?: () => void;
}) {
  return (
    <article className="flex min-h-[100px] min-w-0 items-center gap-2 rounded-2xl border border-[var(--ep-border)] bg-[var(--ep-bg-card)] p-2 shadow-[var(--ep-shadow-sm)] sm:gap-2.5 sm:p-2.5">
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
      >
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1 break-words">
        <h2 className="text-[length:var(--ep-text-sm)] leading-5 font-semibold text-[var(--ep-text-primary)]">
          {title}
        </h2>
        <p
          className={`mt-0.5 text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] ${
            metaClass ?? "text-[var(--ep-text-secondary)]"
          }`}
        >
          {meta}
        </p>
        <p className="mt-1 text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] text-[var(--ep-text-secondary)]">
          {description}
        </p>
      </div>
      {href ? (
        <a
          href={href}
          target={href.startsWith("https://") ? "_blank" : undefined}
          rel={href.startsWith("https://") ? "noopener noreferrer" : undefined}
          className="inline-flex h-11 w-[100px] shrink-0 items-center justify-center rounded-xl bg-[var(--ep-action-primary)] px-1 text-center text-[length:var(--ep-text-xs)] leading-5 font-semibold text-[var(--ep-action-primary-fg)] hover:bg-[var(--ep-action-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ep-focus-ring)] sm:h-12 sm:w-[112px]"
        >
          {action}
        </a>
      ) : (
        <button
          type="button"
          onClick={onClick}
          disabled={!onClick}
          className="inline-flex h-11 w-[100px] shrink-0 items-center justify-center rounded-xl bg-[var(--ep-action-primary)] px-1 text-center text-[length:var(--ep-text-xs)] leading-5 font-semibold text-[var(--ep-action-primary-fg)] hover:bg-[var(--ep-action-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ep-focus-ring)] disabled:cursor-not-allowed disabled:opacity-50 sm:h-12 sm:w-[112px]"
        >
          {action}
        </button>
      )}
    </article>
  );
}

function SupportTabs({
  active,
  onChange,
}: {
  active: "new" | "history";
  onChange: (tab: "new" | "history") => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Refund requests"
      className="mb-4 grid grid-cols-2 rounded-xl border border-[var(--ep-border)] bg-[var(--ep-bg-card)] p-1"
    >
      {(
        [
          ["new", "New Request"],
          ["history", "History"],
        ] as const
      ).map(([tab, label]) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={active === tab}
          onClick={() => onChange(tab)}
          className={`min-h-10 rounded-lg px-3 text-[length:var(--ep-text-sm)] leading-[var(--ep-leading-sm)] font-medium focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ep-focus-ring)] ${
            active === tab
              ? "bg-[var(--ep-primary-soft)] text-[var(--ep-brand-primary)]"
              : "text-[var(--ep-text-secondary)] hover:bg-[var(--ep-bg-surface-secondary)]"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function SupportPage() {
  const [screen, setScreen] = useState<SupportScreen>("help");
  const [refund, setRefund] = useState<RefundDetails>({
    amount: "",
    accountHolder: "",
    bankName: "",
    accountNumber: "",
    confirmAccountNumber: "",
    ifsc: "",
  });
  const [refundErrors, setRefundErrors] = useState<RefundErrors>({});
  const [refundPolicyLanguage, setRefundPolicyLanguage] = useState<"en" | "hi">(
    "en",
  );
  const [refundPolicyAccepted, setRefundPolicyAccepted] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [faqCategory, setFaqCategory] = useState<FaqCategory>("wallet");
  const [deleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false);

  const refundAmount = Number(refund.amount);
  const isRefundFormValid =
    availableRefundBalance > 0 &&
    Number.isFinite(refundAmount) &&
    refundAmount > 0 &&
    refundAmount <= availableRefundBalance &&
    Boolean(refund.accountHolder.trim()) &&
    Boolean(refund.bankName.trim()) &&
    /^[0-9]{9,18}$/.test(refund.accountNumber) &&
    refund.confirmAccountNumber === refund.accountNumber &&
    /^[A-Z]{4}0[A-Z0-9]{6}$/i.test(refund.ifsc.trim()) &&
    refundPolicyAccepted;

  const updateRefundField = (field: RefundField, value: string) => {
    setRefund((current) => ({ ...current, [field]: value }));
    setRefundErrors((current) => ({
      ...current,
      [field]: undefined,
      ...(field === "accountNumber" || field === "confirmAccountNumber"
        ? { confirmAccountNumber: undefined }
        : {}),
    }));
  };

  const getRefundFieldError = (field: RefundField) => {
    switch (field) {
      case "amount":
        if (!refund.amount.trim() || !Number.isFinite(refundAmount) || refundAmount <= 0) {
          return "Enter a refund amount greater than zero.";
        }
        if (refundAmount > availableRefundBalance) {
          return `The refund amount cannot exceed ₹${availableRefundBalance.toFixed(2)}.`;
        }
        return undefined;
      case "accountHolder":
        return refund.accountHolder.trim()
          ? undefined
          : "Enter the account holder name.";
      case "bankName":
        return refund.bankName.trim() ? undefined : "Enter the bank name.";
      case "accountNumber":
        return /^[0-9]{9,18}$/.test(refund.accountNumber)
          ? undefined
          : "Enter a valid bank account number (9–18 digits).";
      case "confirmAccountNumber":
        if (!refund.confirmAccountNumber) {
          return "Re-enter the account number.";
        }
        return refund.confirmAccountNumber === refund.accountNumber
          ? undefined
          : "The account numbers do not match.";
      case "ifsc":
        return /^[A-Z]{4}0[A-Z0-9]{6}$/i.test(refund.ifsc.trim())
          ? undefined
          : "Enter a valid 11-character IFSC code.";
    }
  };

  const validateRefundField = (field: RefundField) => {
    const error = getRefundFieldError(field);
    setRefundErrors((current) => ({ ...current, [field]: error }));
    if (error) {
      toast.warning(error);
    }
    return !error;
  };

  const submitRefundRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!isRefundFormValid || !form.checkValidity()) {
      toast.warning(
        availableRefundBalance <= 0
          ? "No refundable balance is available yet."
          : "Complete the required bank details and agree to the refund policy.",
      );
      return;
    }

    toast.error(
      "Refund requests are not connected to a service yet. Your details have not been submitted.",
      { id: "refund-submission-unavailable" },
    );
  };

  const openRefundScreen = (tab: "new" | "history") => {
    setScreen(tab === "new" ? "refund-new" : "refund-history");
  };

  return (
    <main
      className={`bg-[var(--ep-bg-app)] px-4 text-[var(--ep-text-primary)] sm:px-6 ${
        screen === "privacy"
          ? "pb-4 pt-4"
          : "pb-4 pt-5 sm:pt-6 lg:min-h-screen lg:pb-10"
      }`}
    >
      <div className={`mx-auto w-full ${screen === "help" ? "max-w-[900px]" : "max-w-[720px]"} lg:px-2`}>
        {screen === "help" && (
          <>
            <PageHeading
              title="We're here to help"
              description="Choose how you would like to reach our support team."
            />

            <div className="space-y-2.5">
              <SupportOption
                icon={Phone}
                title="Call Us"
                meta="Available 24/7"
                metaClass="text-[var(--ep-success)]"
                description="Speak directly with our support team."
                action="Call Now"
                href="tel:+917878007018"
                iconClass="bg-[var(--ep-info-soft)] text-[var(--ep-brand-primary)]"
              />
              <SupportOption
                icon={MessageCircle}
                title="WhatsApp Support"
                meta="Typical response: under 5 minutes"
                description="Chat with our support team on WhatsApp."
                action="Start Chat"
                href="https://www.ecoplug.in/contact"
                iconClass="bg-[var(--ep-primary-soft)] text-[var(--ep-connector-filter-icon)]"
              />
              <SupportOption
                icon={Mail}
                title="Email Us"
                meta="Response within 24 hours"
                description="Send us the details and we'll follow up."
                action="Send Email"
                href="mailto:support@ecoplug.in"
                iconClass="bg-[var(--ep-warning-soft)] text-[var(--ep-warning)]"
              />
              <SupportOption
                icon={CircleHelp}
                title="Frequently Asked Questions"
                meta="Self-service help centre"
                description="Find answers to common charging and account questions."
                action="Browse FAQs"
                onClick={() => setScreen("faq")}
                iconClass="bg-[var(--ep-success-soft)] text-[var(--ep-success)]"
              />
            </div>

            <button
              type="button"
              onClick={() => setScreen("privacy")}
              className="mt-3 flex min-h-12 w-full items-center justify-between rounded-xl border border-[var(--ep-border)] bg-[var(--ep-bg-card)] px-4 text-left text-[length:var(--ep-text-sm)] font-medium shadow-[var(--ep-shadow-sm)] hover:bg-[var(--ep-bg-surface-secondary)] focus-visible:outline-2 focus-visible:outline-[var(--ep-focus-ring)]"
            >
              <span className="inline-flex items-center gap-2">
                <Shield aria-hidden="true" className="size-4 text-[var(--ep-brand-primary)]" />
                Privacy Settings
              </span>
              <ChevronRight aria-hidden="true" className="size-4 text-[var(--ep-text-secondary)]" />
            </button>
          </>
        )}

        {screen === "faq" && (
          <>
            <PageHeading
              title="Frequently Asked Questions"
              description="Find answers about charging, payments and your account."
              onBack={() => setScreen("help")}
            />
            <div
              role="tablist"
              aria-label="FAQ categories"
              className="mb-4 grid grid-cols-3 gap-1 rounded-xl border border-[var(--ep-border)] bg-[var(--ep-bg-card)] p-1"
            >
              {faqCategories.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={faqCategory === id}
                  aria-controls="faq-list"
                  onClick={() => setFaqCategory(id)}
                  className={`min-h-10 min-w-0 rounded-lg px-1 text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] font-medium focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ep-focus-ring)] sm:px-2 sm:text-[length:var(--ep-text-sm)] ${
                    faqCategory === id
                      ? "bg-[var(--ep-primary-soft)] text-[var(--ep-brand-primary)]"
                      : "text-[var(--ep-text-secondary)] hover:bg-[var(--ep-bg-surface-secondary)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <SectionCard title={faqContent[faqCategory].title}>
              <div id="faq-list" className="divide-y divide-[var(--ep-border)]">
                {faqContent[faqCategory].questions.map(
                  ({ question, answer }) => (
                    <details key={question} className="group py-4 first:pt-0 last:pb-0">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-sm text-left text-[length:var(--ep-text-sm)] leading-5 font-medium text-[var(--ep-text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--ep-focus-ring)] [&::-webkit-details-marker]:hidden">
                        <span>{question}</span>
                        <ChevronDown
                          aria-hidden="true"
                          className="size-4 shrink-0 text-[var(--ep-text-secondary)] transition-transform group-open:rotate-180"
                        />
                      </summary>
                      <p className="mt-3 pr-7 text-[length:var(--ep-text-sm)] leading-[var(--ep-leading-sm)] text-[var(--ep-text-secondary)]">
                        {answer}
                      </p>
                    </details>
                  ),
                )}
              </div>
            </SectionCard>
          </>
        )}

        {screen === "privacy" && (
          <>
            <PageHeading
              title="Your privacy, in your control."
              description="Manage your data, legal information and account actions."
              onBack={() => setScreen("help")}
              inlineBack
            />

            <div className="space-y-2.5">
              <SectionCard title="Legal" compact>
                <div className="divide-y divide-[var(--ep-border)]">
                  {legalPages.map(
                    ({ title, description, href, icon: Icon, iconClass }) => (
                      <a
                        key={href}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-[72px] w-full items-center gap-3 py-3 text-left no-underline focus-visible:outline-2 focus-visible:outline-[var(--ep-focus-ring)]"
                      >
                        <span
                          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
                        >
                          <Icon aria-hidden="true" className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[length:var(--ep-text-sm)] leading-5 font-semibold text-[var(--ep-text-primary)]">
                            {title}
                          </span>
                          <span className="mt-0.5 block text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] text-[var(--ep-text-secondary)]">
                            {description}
                          </span>
                        </span>
                        <ChevronRight
                          aria-hidden="true"
                          className="size-4 shrink-0 text-[var(--ep-text-secondary)]"
                        />
                      </a>
                    ),
                  )}
                </div>
              </SectionCard>

              <SectionCard title="Wallet & Refund" compact>
                <button
                  type="button"
                  onClick={() => openRefundScreen("new")}
                  className="flex w-full items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-[var(--ep-focus-ring)]"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ep-info-soft)] text-[var(--ep-brand-primary)]">
                    <WalletCards aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[length:var(--ep-text-sm)] leading-5 font-semibold text-[var(--ep-text-primary)]">
                      Request a Refund
                    </span>
                    <span className="mt-0.5 block text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] text-[var(--ep-text-secondary)]">
                      Transfer your wallet balance to your bank account.
                    </span>
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-[var(--ep-text-secondary)]"
                  />
                </button>
              </SectionCard>

              <section className="rounded-xl border border-[var(--ep-border)] bg-[var(--ep-bg-card)] p-3 shadow-[var(--ep-shadow-sm)]">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmationOpen(true)}
                  className="flex w-full items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-[var(--ep-focus-ring)]"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ep-error-soft)] text-[var(--ep-error)]">
                    <Trash2 aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[length:var(--ep-text-sm)] leading-5 font-semibold text-[var(--ep-error)]">
                      Delete Account
                    </span>
                    <span className="mt-0.5 block text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] text-[var(--ep-text-secondary)]">
                      Permanently delete your account.
                    </span>
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-[var(--ep-text-secondary)]"
                  />
                </button>
              </section>
            </div>
          </>
        )}

        {(screen === "refund-new" || screen === "refund-history") && (
          <>
            <PageHeading
              title="Refund"
              description={
                screen === "refund-new"
                  ? "Transfer your available wallet balance to your bank account."
                  : "Review your submitted refund requests and track their status."
              }
              onBack={() => setScreen("privacy")}
              inlineBack
            />
            <SupportTabs
              active={screen === "refund-new" ? "new" : "history"}
              onChange={(tab) => openRefundScreen(tab)}
            />

            {screen === "refund-new" ? (
              <div className="space-y-3">
                <section className="rounded-2xl border border-[var(--ep-status-available-border)] bg-[var(--ep-success-soft)] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] font-semibold tracking-wide text-[var(--ep-success)] uppercase">
                      Available refund balance
                    </p>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[length:var(--ep-text-xs)] text-[var(--ep-success)]">
                      <ShieldCheck aria-hidden="true" className="size-3.5" />
                      Secure wallet
                    </span>
                  </div>
                  <p className="mt-2 text-[length:var(--ep-text-lg)] leading-[var(--ep-leading-lg)] font-bold text-[var(--ep-text-primary)]">
                    ₹{availableRefundBalance.toFixed(2)}
                  </p>
                  <p className="mt-1 text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] text-[var(--ep-text-secondary)]">
                    Eligible wallet balance for refund
                  </p>
                </section>

                {availableRefundBalance <= 0 && (
                  <div
                    role="status"
                    className="flex items-start gap-3 rounded-xl border border-[var(--ep-status-busy-border)] bg-[var(--ep-warning-soft)] p-3.5"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ep-bg-card)] text-[var(--ep-warning)]">
                      <AlertTriangle aria-hidden="true" className="size-5" />
                    </span>
                    <div>
                      <p className="text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] font-semibold text-[var(--ep-warning)]">
                        No refundable balance available
                      </p>
                      <p className="mt-1 text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] text-[var(--ep-text-secondary)]">
                        No eligible balance is available, so the amount field is
                        disabled. It unlocks when eligible funds are available.
                      </p>
                    </div>
                  </div>
                )}

                <form
                  className="space-y-4 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0"
                  onSubmit={submitRefundRequest}
                  noValidate
                >
                  <div>
                    <label
                      htmlFor="refund-amount"
                      className="mb-1.5 block text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] font-medium text-[var(--ep-text-primary)]"
                    >
                      Refund amount
                    </label>
                    <div className="flex h-14 items-center gap-3 rounded-lg border border-[var(--ep-border)] bg-[var(--ep-bg-muted)] px-3">
                      <span className="text-[length:var(--ep-text-sm)] font-semibold text-[var(--ep-text-secondary)]">
                        ₹
                      </span>
                      <Input
                        id="refund-amount"
                        type={availableRefundBalance > 0 ? "number" : "text"}
                        inputMode="decimal"
                        min="0.01"
                        max={availableRefundBalance}
                        step="0.01"
                        disabled={availableRefundBalance <= 0}
                        value={
                          availableRefundBalance > 0
                            ? refund.amount
                            : "0.00 · No balance available"
                        }
                        onChange={(event) =>
                          updateRefundField("amount", event.target.value)
                        }
                        onBlur={() => {
                          if (availableRefundBalance > 0) {
                            validateRefundField("amount");
                          }
                        }}
                        aria-label="Refund amount"
                        className="h-full min-w-0 flex-1 border-0 bg-transparent px-0 text-[length:var(--ep-text-sm)] text-[var(--ep-text-primary)] shadow-none placeholder:text-[var(--ep-text-muted)] focus-visible:ring-0 disabled:cursor-not-allowed disabled:text-[var(--ep-text-disabled)]"
                      />
                    </div>
                    <p className="mt-1.5 text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] text-[var(--ep-text-secondary)]">
                      Available refundable balance: ₹
                      {availableRefundBalance.toFixed(2)}
                    </p>
                  </div>

                  <section className="space-y-3 border-t border-[var(--ep-border)] pt-4">
                    <div>
                      <h2 className="text-[length:var(--ep-text-lg)] leading-[var(--ep-leading-lg)] font-semibold text-[var(--ep-text-primary)]">
                        Bank details
                      </h2>
                      <p className="mt-0.5 text-[length:var(--ep-text-sm)] leading-[var(--ep-leading-sm)] text-[var(--ep-text-secondary)]">
                        Refunds are sent to the bank account you provide.
                      </p>
                    </div>
                    <Field
                      id="refund-account-holder"
                      label="Account holder name"
                      autoComplete="name"
                      placeholder="Enter name as per bank records"
                      value={refund.accountHolder}
                      onChange={(event) =>
                        updateRefundField("accountHolder", event.target.value)
                      }
                      onBlur={() => validateRefundField("accountHolder")}
                      error={refundErrors.accountHolder}
                      required
                    />
                    <Field
                      id="refund-bank-name"
                      label="Bank name"
                      autoComplete="organization"
                      placeholder="Enter bank name"
                      value={refund.bankName}
                      onChange={(event) =>
                        updateRefundField("bankName", event.target.value)
                      }
                      onBlur={() => validateRefundField("bankName")}
                      error={refundErrors.bankName}
                      maxLength={80}
                      required
                    />
                    <Field
                      id="refund-account-number"
                      label="Account number"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="Enter account number"
                      value={refund.accountNumber}
                      onChange={(event) =>
                        updateRefundField("accountNumber", event.target.value)
                      }
                      onBlur={() => validateRefundField("accountNumber")}
                      error={refundErrors.accountNumber}
                      pattern="[0-9]{9,18}"
                      maxLength={18}
                      required
                    />
                    <Field
                      id="refund-confirm-account-number"
                      label="Confirm account number"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="Re-enter account number"
                      value={refund.confirmAccountNumber}
                      onChange={(event) =>
                        updateRefundField(
                          "confirmAccountNumber",
                          event.target.value,
                        )
                      }
                      onBlur={() =>
                        validateRefundField("confirmAccountNumber")
                      }
                      error={refundErrors.confirmAccountNumber}
                      pattern="[0-9]{9,18}"
                      maxLength={18}
                      required
                    />
                    <Field
                      id="refund-ifsc"
                      label="IFSC code"
                      type="text"
                      autoComplete="off"
                      autoCapitalize="characters"
                      placeholder="Enter 11-character IFSC code"
                      value={refund.ifsc}
                      onChange={(event) =>
                        updateRefundField("ifsc", event.target.value)
                      }
                      onBlur={() => validateRefundField("ifsc")}
                      error={refundErrors.ifsc}
                      pattern="[A-Za-z]{4}0[A-Za-z0-9]{6}"
                      maxLength={11}
                      required
                    />
                  </section>

                  <section className="rounded-xl border border-[var(--ep-border)] bg-[var(--ep-bg-card)] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="pt-1 text-[length:var(--ep-text-sm)] leading-5 font-semibold text-[var(--ep-text-primary)]">
                        Refund policy &amp; fee notice
                      </h2>
                      <div
                        role="group"
                        aria-label="Refund policy language"
                        className="flex shrink-0 rounded-lg border border-[var(--ep-border)] p-0.5"
                      >
                        {(
                          [
                            ["en", "English"],
                            ["hi", "हिंदी"],
                          ] as const
                        ).map(([language, label]) => (
                          <button
                            key={language}
                            type="button"
                            aria-pressed={refundPolicyLanguage === language}
                            onClick={() =>
                              setRefundPolicyLanguage(language)
                            }
                            className={`min-h-8 rounded-md px-2 text-[length:var(--ep-text-xs)] font-medium focus-visible:outline-2 focus-visible:outline-[var(--ep-focus-ring)] ${
                              refundPolicyLanguage === language
                                ? "bg-[var(--ep-info-soft)] text-[var(--ep-brand-primary)]"
                                : "text-[var(--ep-text-secondary)]"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="mt-3 text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] text-[var(--ep-text-secondary)]">
                      {refundPolicyCopy[refundPolicyLanguage].description}
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <div className="min-w-0 rounded-lg bg-[var(--ep-info-soft)] p-2.5">
                        <p className="text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] font-medium text-[var(--ep-text-secondary)] uppercase">
                          {refundPolicyCopy[refundPolicyLanguage].feeLabel}
                        </p>
                        <p className="mt-1 text-[length:var(--ep-text-sm)] leading-5 font-semibold text-[var(--ep-brand-primary)]">
                          2% + ₹10
                        </p>
                      </div>
                      <div className="min-w-0 rounded-lg bg-[var(--ep-info-soft)] p-2.5">
                        <p className="text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] font-medium text-[var(--ep-text-secondary)] uppercase">
                          {refundPolicyCopy[refundPolicyLanguage].timeLabel}
                        </p>
                        <p className="mt-1 text-[length:var(--ep-text-sm)] leading-5 font-semibold text-[var(--ep-text-primary)]">
                          {refundPolicyCopy[refundPolicyLanguage].processingTime}
                        </p>
                      </div>
                    </div>
                  </section>

                  <label className="flex min-h-8 items-start gap-3 text-[length:var(--ep-text-xs)] leading-[var(--ep-leading-xs)] text-[var(--ep-text-primary)]">
                    <input
                      type="checkbox"
                      checked={refundPolicyAccepted}
                      onChange={(event) => {
                        const accepted = event.target.checked;
                        setRefundPolicyAccepted(accepted);
                        setConsentError(!accepted);
                        if (!accepted) {
                          toast.warning(
                            "Agree to the refund fee and policy to continue.",
                          );
                        }
                      }}
                      aria-invalid={consentError}
                      aria-describedby={
                        consentError ? "refund-policy-error" : undefined
                      }
                      className="mt-0.5 size-4 shrink-0 accent-[var(--ep-brand-primary)]"
                    />
                    <span>
                      {refundPolicyCopy[refundPolicyLanguage].consent}
                      {consentError && (
                        <span
                          id="refund-policy-error"
                          role="alert"
                          className="mt-1 block text-[var(--ep-error)]"
                        >
                          Agreement is required to continue.
                        </span>
                      )}
                    </span>
                  </label>

                  <div className="fixed inset-x-0 bottom-[calc(var(--ecoplug-bottom-nav-height)+env(safe-area-inset-bottom))] z-30 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-6 lg:static lg:mt-4 lg:p-0">
                    <div className="mx-auto w-full max-w-[560px]">
                      <Button
                        type="submit"
                        disabled={!isRefundFormValid}
                        className={`h-14 w-full rounded-xl text-[length:var(--ep-text-sm)] font-semibold transition-colors duration-200 disabled:opacity-100 ${
                          isRefundFormValid
                            ? "cursor-pointer bg-[var(--ep-action-primary)] text-[var(--ep-action-primary-fg)] hover:bg-[var(--ep-action-primary-hover)]"
                            : "cursor-not-allowed bg-[var(--ep-info-soft)] text-[var(--ep-text-secondary)]"
                        }`}
                      >
                        Submit refund request
                      </Button>
                    </div>
                  </div>
                </form>
              </div>
            ) : (
              <section className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-[var(--ep-border)] bg-[var(--ep-bg-card)] px-5 py-10 text-center shadow-[var(--ep-shadow-sm)]">
                <span className="flex size-24 items-center justify-center rounded-[28px] bg-[var(--ep-primary-soft)] text-[var(--ep-connector-filter-icon)]">
                  <FileText aria-hidden="true" className="size-9" />
                </span>
                <h2 className="mt-6 text-[length:var(--ep-text-lg)] leading-[var(--ep-leading-lg)] font-semibold text-[var(--ep-text-primary)]">
                  No refund requests
                </h2>
                <p className="mt-2 max-w-[300px] text-[length:var(--ep-text-sm)] leading-[var(--ep-leading-sm)] text-[var(--ep-text-secondary)]">
                  Your submitted refund requests will appear here. You can
                  track their status and payout details from this page.
                </p>
                <Button
                  type="button"
                  onClick={() => openRefundScreen("new")}
                  className="mt-6 h-14 w-full max-w-[280px] rounded-xl bg-[var(--ep-action-primary)] px-5 text-[length:var(--ep-text-sm)] font-semibold text-[var(--ep-action-primary-fg)] hover:bg-[var(--ep-action-primary-hover)]"
                >
                  Start a new request
                </Button>
              </section>
            )}
          </>
        )}
      </div>

      <Dialog
        open={deleteConfirmationOpen}
        onOpenChange={setDeleteConfirmationOpen}
      >
        <DialogContent className="border border-[var(--ep-border)] bg-[var(--ep-bg-card)] text-[var(--ep-text-primary)]">
          <DialogHeader>
            <DialogTitle className="text-[length:var(--ep-text-base)] font-semibold">
              Delete your account?
            </DialogTitle>
            <DialogDescription className="text-[length:var(--ep-text-sm)] leading-5 text-[var(--ep-text-secondary)]">
              This action cannot be undone. Account deletion is not connected
              in this application, so confirming will not delete your data.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteConfirmationOpen(false)}
              className="h-10 rounded-lg border-[var(--ep-border-strong)]"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => {
                setDeleteConfirmationOpen(false);
                toast.error(
                  "Account deletion is not available. No changes were made.",
                );
              }}
              className="h-10 rounded-lg bg-[var(--ep-error)] text-white hover:opacity-90"
            >
              Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toaster
        position="bottom-right"
        offset={{
          bottom:
            "calc(var(--ecoplug-bottom-nav-height) + env(safe-area-inset-bottom) + 12px)",
        }}
        mobileOffset={{
          bottom:
            "calc(var(--ecoplug-bottom-nav-height) + env(safe-area-inset-bottom) + 12px)",
        }}
      />
    </main>
  );
}

export default SupportPage;
