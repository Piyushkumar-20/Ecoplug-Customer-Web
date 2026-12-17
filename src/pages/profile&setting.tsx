import { useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowLeft,
  Bookmark,
  CarFront,
  Check,
  ChevronRight,
  CreditCard,
  Edit2,
  Heart,
  Info,
  MapPin,
  Navigation,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  WalletCards,
  Zap,
} from "lucide-react";

import BottomNavigation from "@/components/layout/BottomNavigation";
import MobileHeader from "@/components/layout/MobileHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

type SettingsView =
  | "profile"
  | "saved-stations"
  | "vehicles"
  | "vehicles-empty"
  | "vehicle-form"
  | "payment-methods"
  | "payment-methods-empty";

type ProfileTab = "personal" | "vehicles" | "saved" | "payments";
type StationFilter = "All" | "Available" | "DC Fast" | "AC";

type Vehicle = {
  make: string;
  model: string;
  registration: string;
  year: string;
  battery: string;
  connector: string;
};

type Station = {
  name: string;
  address: string;
  connectors: string;
  type: string;
  power: string;
  price: string;
  available: boolean;
};

interface ProfileSettingsPageProps {
  initialView?: SettingsView;
}

const initialVehicles: Vehicle[] = [
  {
    make: "Tata",
    model: "Nexon EV",
    registration: "MH12AB1234",
    year: "2026",
    battery: "45.00",
    connector: "CCS2",
  },
  {
    make: "Tata",
    model: "Nexon EV",
    registration: "MH11AB12222",
    year: "2026",
    battery: "45.00",
    connector: "Not added",
  },
];

const stations: Station[] = [
  {
    name: "GreenVolt Hub",
    address: "Whitefield Main Road, Bengaluru",
    connectors: "4 of 6 connectors free",
    type: "DC Fast",
    power: "60 kW",
    price: "₹18 / kWh",
    available: true,
  },
  {
    name: "CityCharge Point",
    address: "100 Feet Road, Indiranagar",
    connectors: "2 of 4 connectors free",
    type: "AC",
    power: "22 kW",
    price: "₹16 / kWh",
    available: true,
  },
  {
    name: "ITPL Tech Park",
    address: "ITPL, Whitefield",
    connectors: "2 of 3 connectors free",
    type: "DC Fast",
    power: "120 kW",
    price: "₹20 / kWh",
    available: true,
  },
];

const cardClass =
  "rounded-xl border border-[var(--ep-border)] bg-[var(--ep-bg-card)] shadow-[var(--ep-shadow-sm)]";
const primaryButtonClass =
  "bg-[var(--ep-action-primary)] text-[var(--ep-action-primary-fg)] text-[length:var(--ep-text-sm)] hover:opacity-90";
const inputClass =
  "h-10 rounded-lg border-[var(--ep-border)] bg-[var(--ep-bg-surface-secondary)] text-[var(--ep-text-primary)] text-[length:var(--ep-text-sm)] md:text-[length:var(--ep-text-sm)] placeholder:text-[var(--ep-text-muted)]";

function PageHeading() {
  return (
    <header className="mb-3">
      <h1 className="text-[length:var(--ep-text-lg)] font-semibold leading-6 text-[var(--ep-text-primary)]">
        Profile &amp; Settings
      </h1>
      <p className="mt-1 text-[length:var(--ep-text-xs)] leading-4 text-[var(--ep-text-secondary)]">
        Manage your account and preferences.
      </p>
    </header>
  );
}

function SettingsTabs({
  active,
  onSelect,
}: {
  active: ProfileTab;
  onSelect: (tab: ProfileTab) => void;
}) {
  const tabs: { id: ProfileTab; label: string }[] = [
    { id: "personal", label: "Personal info" },
    { id: "vehicles", label: "Vehicles" },
    { id: "saved", label: "Saved stations" },
    { id: "payments", label: "Payments" },
  ];

  return (
    <nav
      aria-label="Profile sections"
      className="-mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
    >
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-current={active === id ? "page" : undefined}
          onClick={() => onSelect(id)}
          className={`shrink-0 rounded-full border px-3 py-1.5 text-[length:var(--ep-text-xs)] font-medium transition-colors ${
            active === id
              ? "border-[var(--ep-action-secondary)] bg-[var(--ep-action-secondary)] text-[var(--ep-action-secondary-fg)]"
              : "border-[var(--ep-border)] bg-[var(--ep-bg-card)] text-[var(--ep-text-secondary)]"
          }`}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className={`${cardClass} p-3`}>
      <div className="mb-3">
        <h2 className="text-[length:var(--ep-text-xs)] leading-4 font-semibold text-[var(--ep-text-primary)]">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-[length:var(--ep-text-xs)] leading-4 text-[var(--ep-text-secondary)]">
            {description}
          </p>
        )}
      </div>
      {children}
    </section>
  );
}

function Metric({
  value,
  label,
  emphasized = false,
}: {
  value: string;
  label: string;
  emphasized?: boolean;
}) {
  return (
    <div
      className={`min-w-0 flex-1 rounded-xl border p-2 ${
        emphasized
          ? "border-[var(--ep-action-secondary)] bg-[var(--ep-warning-soft)]"
          : "border-[var(--ep-border)] bg-[var(--ep-bg-card)]"
      }`}
    >
      <p className="truncate text-[length:var(--ep-text-sm)] leading-5 font-semibold text-[var(--ep-text-primary)]">
        {value}
      </p>
      <p className="mt-0.5 text-[length:var(--ep-text-xs)] leading-3 text-[var(--ep-text-secondary)]">
        {label}
      </p>
    </div>
  );
}

function VehicleIllustration() {
  return (
    <div className="flex h-16 items-center justify-center rounded-lg bg-[var(--ep-info-soft)] text-[var(--ep-brand-primary)]">
      <img
        src="/assets/profile-vehicle.png"
        alt=""
        className="h-full max-w-full object-contain"
      />
    </div>
  );
}

function VehicleCard({
  vehicle,
  featured,
  onSelect,
}: {
  vehicle: Vehicle;
  featured?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full rounded-xl border bg-[var(--ep-bg-card)] p-2 text-left shadow-[var(--ep-shadow-sm)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ep-focus-ring)] ${
        featured
          ? "border-[var(--ep-action-secondary)]"
          : "border-[var(--ep-border)]"
      }`}
    >
      <div className="relative">
        <VehicleIllustration />
        <span className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-[var(--ep-bg-card)] text-[var(--ep-text-secondary)]">
          <ChevronRight aria-hidden="true" className="size-4" />
        </span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <div>
          <p className="text-[length:var(--ep-text-xs)] text-[var(--ep-text-secondary)]">
            {vehicle.make}
          </p>
          <p className="text-[length:var(--ep-text-xs)] leading-4 font-semibold text-[var(--ep-text-primary)]">
            {vehicle.model}
          </p>
        </div>
        <span className="rounded-md border border-[var(--ep-border-strong)] px-2 py-1 text-[length:var(--ep-text-xs)] font-medium text-[var(--ep-text-primary)]">
          {vehicle.registration}
        </span>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2 border-t border-[var(--ep-border)] pt-2">
        <VehicleFact label="Model year" value={vehicle.year} />
        <VehicleFact
          label="Battery"
          value={`${vehicle.battery} kWh`}
        />
        <VehicleFact label="Connector" value={vehicle.connector} />
      </div>
    </button>
  );
}

function VehicleFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[length:var(--ep-text-xs)] text-[var(--ep-text-secondary)]">{label}</p>
      <p className="truncate text-[length:var(--ep-text-xs)] font-semibold text-[var(--ep-text-primary)]">
        {value}
      </p>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border-b border-[var(--ep-border)] py-2 last:border-b-0">
      <dt className="text-[length:var(--ep-text-xs)] text-[var(--ep-text-secondary)]">
        {label}
      </dt>
      <dd className="mt-0.5 text-[length:var(--ep-text-sm)] leading-5 font-medium text-[var(--ep-text-primary)]">
        {value}
      </dd>
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: "vehicle" | "payment";
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}) {
  const Icon = icon === "vehicle" ? CarFront : CreditCard;

  return (
    <section
      className={`${cardClass} flex flex-col items-center px-4 py-5 text-center`}
    >
      <span
        className={`relative flex size-20 items-center justify-center rounded-full ${
          icon === "vehicle"
            ? "bg-[var(--ep-info-soft)] text-[var(--ep-brand-primary)]"
            : "bg-[var(--ep-success-soft)] text-[var(--ep-success)]"
        }`}
      >
        <Icon aria-hidden="true" className="size-10" strokeWidth={1.6} />
        {icon === "vehicle" && (
          <Zap
            aria-hidden="true"
            className="absolute bottom-1 right-1 size-5 rounded-full bg-[var(--ep-action-secondary)] p-1 text-[var(--ep-brand-primary-dark)]"
          />
        )}
      </span>
      <h2 className="mt-3 text-[length:var(--ep-text-sm)] leading-5 font-semibold text-[var(--ep-text-primary)]">
        {title}
      </h2>
      <p className="mt-1 max-w-xs text-[length:var(--ep-text-xs)] leading-4 text-[var(--ep-text-secondary)]">
        {description}
      </p>
      <Button
        type="button"
        onClick={onAction}
        className={`mt-4 h-9 w-full rounded-lg ${primaryButtonClass}`}
      >
        <Plus aria-hidden="true" className="size-4" />
        {actionLabel}
      </Button>
    </section>
  );
}

function SubpageHeading({
  title,
  description,
  onBack,
}: {
  title: string;
  description: string;
  onBack: () => void;
}) {
  const inlineTitle = title === "My Vehicles" || title === "Manage Vehicles";

  return (
    <header className="mb-3">
      <button
        type="button"
        onClick={onBack}
        className="mb-2 inline-flex items-center gap-2 text-[length:var(--ep-text-xs)] leading-4 font-medium text-[var(--ep-text-primary)] hover:text-[var(--ep-brand-primary)]"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {inlineTitle && <span>{title}</span>}
      </button>
      {!inlineTitle && (
        <h1 className="text-[length:var(--ep-text-base)] leading-6 font-semibold text-[var(--ep-text-primary)]">
          {title}
        </h1>
      )}
      {description && (
        <p className="mt-1 text-[length:var(--ep-text-xs)] leading-4 text-[var(--ep-text-secondary)]">
          {description}
        </p>
      )}
    </header>
  );
}

function SavedStationCard({
  station,
  onBookmark,
}: {
  station: Station;
  onBookmark: () => void;
}) {
  return (
    <article className={`${cardClass} p-2.5`}>
      <div className="flex items-start gap-2.5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--ep-info-soft)] text-[var(--ep-brand-primary)]">
          <Zap aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-[length:var(--ep-text-xs)] leading-4 font-semibold text-[var(--ep-text-primary)]">
                {station.name}
              </h3>
              <p className="mt-0.5 flex items-center gap-1 text-[length:var(--ep-text-xs)] leading-3 text-[var(--ep-text-secondary)]">
                <MapPin aria-hidden="true" className="size-3 shrink-0" />
                <span className="truncate">{station.address}</span>
              </p>
              <p className="mt-1 text-[length:var(--ep-text-xs)] text-[var(--ep-text-secondary)]">
                {station.connectors}
              </p>
            </div>
            <button
              type="button"
              aria-label={`Remove ${station.name} from saved stations`}
              onClick={onBookmark}
              className="rounded-md p-1 text-[var(--ep-action-secondary)] hover:bg-[var(--ep-warning-soft)]"
            >
              <Bookmark aria-hidden="true" className="size-4 fill-current" />
            </button>
          </div>
        </div>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1 border-t border-[var(--ep-border)] pt-2">
        <VehicleFact label="Charger type" value={station.type} />
        <VehicleFact label="Max power" value={station.power} />
        <VehicleFact label="Price" value={station.price} />
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ep-success-soft)] px-2 py-1 text-[length:var(--ep-text-xs)] font-medium text-[var(--ep-success)]">
          <span className="size-1.5 rounded-full bg-current" />
          {station.available ? "Available" : "Busy"}
        </span>
        <div className="flex gap-1.5">
          <a
            href={`https://maps.google.com/?q=${encodeURIComponent(station.address)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--ep-border)] px-2 text-[length:var(--ep-text-xs)] font-medium text-[var(--ep-text-primary)] hover:bg-[var(--ep-bg-surface-secondary)]"
          >
            <Navigation aria-hidden="true" className="size-3" />
            Directions
          </a>
          <a
            href="/maps"
            className="inline-flex h-7 items-center rounded-md border border-[var(--ep-border)] px-2 text-[length:var(--ep-text-xs)] font-medium text-[var(--ep-text-primary)] hover:bg-[var(--ep-bg-surface-secondary)]"
          >
            View on Map
          </a>
        </div>
      </div>
    </article>
  );
}

function PaymentMethodCard({
  icon,
  title,
  details,
  caption,
}: {
  icon: "upi" | "card";
  title: string;
  details: string;
  caption: string;
}) {
  const Icon = icon === "upi" ? WalletCards : CreditCard;

  return (
    <article className={`${cardClass} flex items-center gap-3 p-3`}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--ep-info-soft)] text-[var(--ep-brand-primary)]">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-[length:var(--ep-text-xs)] font-semibold text-[var(--ep-text-primary)]">
          {title}
        </h2>
        <p className="mt-0.5 truncate text-[length:var(--ep-text-xs)] leading-4 font-medium text-[var(--ep-text-primary)]">
          {details}
        </p>
        <p className="text-[length:var(--ep-text-xs)] text-[var(--ep-text-secondary)]">{caption}</p>
      </div>
      <ChevronRight
        aria-hidden="true"
        className="size-4 shrink-0 text-[var(--ep-text-secondary)]"
      />
    </article>
  );
}

function ProfileContent({
  chargingPreferences,
  onTogglePreference,
}: {
  chargingPreferences: { instant: boolean; auto: boolean };
  onTogglePreference: (preference: "instant" | "auto") => void;
}) {
  return (
    <div className="space-y-2.5">
      <section className={`${cardClass} p-3`}>
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-full bg-[var(--ep-info-soft)] text-[length:var(--ep-text-xs)] leading-4 font-semibold text-[var(--ep-brand-primary)]">
            A
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[length:var(--ep-text-sm)] leading-5 font-semibold text-[var(--ep-text-primary)]">
               Anjali
            </p>
            <p className="text-[length:var(--ep-text-xs)] text-[var(--ep-text-secondary)]">
              EcoPlug customer account
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="mt-2 h-8 w-full border-[var(--ep-border)] bg-[var(--ep-bg-card)] text-[length:var(--ep-text-sm)] text-[var(--ep-text-primary)]"
        >
          <Edit2 aria-hidden="true" className="size-3" />
          Edit information
        </Button>
      </section>

      <SectionCard
        title="Charging preferences"
        description="Choose how your EV charging starts."
      >
        <PreferenceRow
          icon="zap"
          title="Instant Charging"
          checked={chargingPreferences.instant}
          onCheckedChange={() => onTogglePreference("instant")}
        />
        <PreferenceRow
          icon="auto"
          title="Auto Charge"
          checked={chargingPreferences.auto}
          onCheckedChange={() => onTogglePreference("auto")}
        />
      </SectionCard>

      <SectionCard
        title="Personal details"
        description="Your basic profile information."
      >
        <dl>
          <DetailRow label="Full name" value="Anjali" />
          <DetailRow label="Date of birth" value="Not added" />
          <DetailRow label="Gender" value="Not added" />
          <DetailRow label="Email address" value="anjali@example.com" />
          <DetailRow label="Mobile number" value="Not added" />
        </dl>
      </SectionCard>
    </div>
  );
}

function ContactMethod({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="flex items-end gap-2 border-b border-[var(--ep-border)] py-3 last:border-b-0 last:pb-0">
      <div className="min-w-0 flex-1">
        <p className="text-[length:var(--ep-text-xs)] text-[var(--ep-text-secondary)]">
          {title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <p className="text-[length:var(--ep-text-sm)] text-[var(--ep-text-secondary)]">
            {value}
          </p>
          <span className="inline-flex shrink-0 rounded-full border border-[var(--ep-action-secondary)] bg-[var(--ep-warning-soft)] px-2 py-0.5 text-[length:var(--ep-text-xs)] font-medium text-[var(--ep-warning)]">
            Not verified
          </span>
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        disabled
        title="Verification is not available yet."
        className="h-7 shrink-0 border-[var(--ep-brand-primary)] bg-[var(--ep-info-soft)] px-3 text-[length:var(--ep-text-xs)] text-[var(--ep-brand-primary)] disabled:cursor-not-allowed disabled:opacity-100"
      >
        Verify
      </Button>
    </div>
  );
}

function ContactDetails() {
  return (
    <section className={`${cardClass} p-3`}>
      <div className="mb-2">
        <h2 className="text-[length:var(--ep-text-sm)] font-semibold text-[var(--ep-text-primary)]">
          Contact details
        </h2>
        <p className="mt-0.5 text-[length:var(--ep-text-xs)] text-[var(--ep-text-secondary)]">
          Used for important account updates.
        </p>
      </div>
      <ContactMethod
        title="Email address"
        value="Add your email address"
      />
      <ContactMethod
        title="Mobile number"
        value="Add your mobile number"
      />
    </section>
  );
}

function AccountSettings({
  onSelect,
}: {
  onSelect: (tab: ProfileTab) => void;
}) {
  const settings: {
    label: string;
    tab: ProfileTab;
    icon: typeof CarFront;
  }[] = [
    { label: "Vehicles", tab: "vehicles", icon: CarFront },
    { label: "Saved stations", tab: "saved", icon: Heart },
    { label: "Payment methods", tab: "payments", icon: CreditCard },
  ];

  return (
    <section className={`${cardClass} p-3`}>
      <div className="mb-2">
        <h2 className="text-[length:var(--ep-text-sm)] font-semibold text-[var(--ep-text-primary)]">
          Account settings
        </h2>
        <p className="mt-0.5 text-[length:var(--ep-text-xs)] text-[var(--ep-text-secondary)]">
          Vehicles, stations and payments.
        </p>
      </div>
      <div>
        {settings.map(({ label, tab, icon: Icon }) => (
          <button
            key={tab}
            type="button"
            onClick={() => onSelect(tab)}
            className="flex min-h-12 w-full items-center gap-3 border-b border-[var(--ep-border)] py-2 text-left last:border-b-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ep-focus-ring)]"
          >
            <Icon
              aria-hidden="true"
              className="size-5 shrink-0 text-[var(--ep-text-secondary)]"
            />
            <span className="flex-1 text-[length:var(--ep-text-sm)] font-medium text-[var(--ep-text-primary)]">
              {label}
            </span>
            <ChevronRight
              aria-hidden="true"
              className="size-4 text-[var(--ep-text-secondary)]"
            />
          </button>
        ))}
      </div>
    </section>
  );
}

function SecurityBanner() {
  return (
    <aside className="flex items-center gap-2 rounded-lg bg-[var(--ep-success-soft)] p-2.5 text-[var(--ep-text-secondary)]">
      <Info aria-hidden="true" className="size-4 shrink-0 text-[var(--ep-brand-primary)]" />
      <p className="text-[length:var(--ep-text-xs)]">
        Your information is kept secure.
      </p>
    </aside>
  );
}

function LogoutButton() {
  return (
    <Button
      type="button"
      variant="outline"
      disabled
      title="Log out is not available yet."
      className="h-12 w-full rounded-xl border-[var(--ep-error)] bg-[var(--ep-bg-card)] text-[length:var(--ep-text-sm)] font-semibold text-[var(--ep-error)] disabled:cursor-not-allowed disabled:opacity-100"
    >
      Log out
    </Button>
  );
}

function PreferenceRow({
  icon,
  title,
  description,
  checked,
  onCheckedChange,
}: {
  icon: "zap" | "auto";
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: () => void;
}) {
  const Icon = icon === "zap" ? Zap : RefreshCw;

  return (
    <div className="flex items-center gap-2.5 py-2 first:pt-0 last:pb-0">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--ep-info-soft)] text-[var(--ep-brand-primary)]">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[length:var(--ep-text-sm)] font-semibold text-[var(--ep-text-primary)]">
           {title}
        </p>
        <p className="text-[length:var(--ep-text-sm)] leading-4 text-[var(--ep-text-secondary)]">
          {description}
        </p>
      </div>
      <Switch
        aria-label={title}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="data-checked:bg-[var(--ep-action-primary)]"
      />
    </div>
  );
}

function VehicleForm({
  initialVehicle,
  onBack,
  onSave,
}: {
  initialVehicle?: Vehicle;
  onBack: () => void;
  onSave: (vehicle: Vehicle) => void;
}) {
  const [draft, setDraft] = useState<Vehicle>(
    initialVehicle ?? {
      make: "",
      model: "",
      registration: "",
      year: "",
      battery: "",
      connector: "",
    },
  );

  const updateDraft = (field: keyof Vehicle, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave(draft);
  };

  return (
    <>
      <SubpageHeading
        title="Manage Vehicles"
        description=""
        onBack={onBack}
      />
      <form className="space-y-3" onSubmit={handleSubmit}>
        <section className={`${cardClass} p-3`}>
          <div className="border-l-2 border-[var(--ep-action-secondary)] pl-2">
            <h2 className="text-[length:var(--ep-text-xs)] leading-4 font-semibold text-[var(--ep-text-primary)]">
              Vehicle Details
            </h2>
            <p className="mt-1 text-[length:var(--ep-text-xs)] text-[var(--ep-text-secondary)]">
              Enter the details of your electric vehicle.
            </p>
          </div>

          <label className="mt-3 block text-[length:var(--ep-text-xs)] font-medium text-[var(--ep-text-primary)]">
            Brand / Make <span className="text-[var(--ep-error)]">*</span>
            <Input
              required
              value={draft.make}
              onChange={(event) => updateDraft("make", event.target.value)}
              placeholder="Enter make (e.g. Tata, MG)"
              className={`mt-1 ${inputClass}`}
            />
          </label>

          <label className="mt-2 block text-[length:var(--ep-text-xs)] font-medium text-[var(--ep-text-primary)]">
            Model <span className="text-[var(--ep-error)]">*</span>
            <Input
              required
              value={draft.model}
              onChange={(event) => updateDraft("model", event.target.value)}
              placeholder="e.g. Nexon EV"
              className={`mt-1 ${inputClass}`}
            />
          </label>
        </section>

        <section className={`${cardClass} p-3`}>
          <div className="border-l-2 border-[var(--ep-action-secondary)] pl-2">
            <h2 className="text-[length:var(--ep-text-xs)] leading-4 font-semibold text-[var(--ep-text-primary)]">
              Registration
            </h2>
          </div>
          <label className="mt-3 block text-[length:var(--ep-text-xs)] font-medium text-[var(--ep-text-primary)]">
            Registration Number{" "}
            <span className="text-[var(--ep-error)]">*</span>
            <Input
              required
              value={draft.registration}
              onChange={(event) =>
                updateDraft("registration", event.target.value)
              }
              placeholder="e.g. MH12AB1234"
              className={`mt-1 ${inputClass}`}
            />
          </label>
        </section>

        <section className={`${cardClass} p-3`}>
          <div className="border-l-2 border-[var(--ep-action-secondary)] pl-2">
            <h2 className="text-[length:var(--ep-text-xs)] leading-4 font-semibold text-[var(--ep-text-primary)]">
              Specifications
            </h2>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="text-[length:var(--ep-text-xs)] font-medium text-[var(--ep-text-primary)]">
              Year <span className="text-[var(--ep-error)]">*</span>
              <Input
                required
                inputMode="numeric"
                value={draft.year}
                onChange={(event) => updateDraft("year", event.target.value)}
                placeholder="2024"
                className={`mt-1 ${inputClass}`}
              />
            </label>
            <label className="text-[length:var(--ep-text-xs)] font-medium text-[var(--ep-text-primary)]">
              Battery (kWh)
              <Input
                inputMode="decimal"
                value={draft.battery}
                onChange={(event) =>
                  updateDraft("battery", event.target.value)
                }
                placeholder="40.5"
                className={`mt-1 ${inputClass}`}
              />
            </label>
          </div>
        </section>

        <Button
          type="submit"
          className={`h-9 w-full rounded-lg ${primaryButtonClass}`}
        >
          <Check aria-hidden="true" className="size-4" />
          Save Vehicle
        </Button>
      </form>
    </>
  );
}

function SavedStations({
  savedStations,
  search,
  onSearchChange,
  filter,
  onFilterChange,
  onRemove,
}: {
  savedStations: Station[];
  search: string;
  onSearchChange: (value: string) => void;
  filter: StationFilter;
  onFilterChange: (value: StationFilter) => void;
  onRemove: (name: string) => void;
}) {
  const filters: StationFilter[] = ["All", "Available", "DC Fast", "AC"];
  const filteredStations = savedStations.filter((station) => {
    const matchesSearch = `${station.name} ${station.address}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesFilter =
      filter === "All" ||
      (filter === "Available" && station.available) ||
      station.type === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <>
      <div className="mb-3">
        <h2 className="text-[length:var(--ep-text-sm)] leading-5 font-semibold text-[var(--ep-text-primary)]">
          Saved Stations
        </h2>
        <p className="mt-0.5 text-[length:var(--ep-text-xs)] text-[var(--ep-text-secondary)]">
          Your favourite charging locations, at a glance.
        </p>
      </div>

      <div className="mb-3 flex gap-1.5">
        <Metric value="08" label="Saved locations" />
        <Metric value="05" label="Ready to charge" emphasized />
        <Metric value="1.2 km" label="Nearest station" />
      </div>

      <label className="relative block">
        <Search
          aria-hidden="true"
          className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--ep-text-secondary)]"
        />
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by station name or location"
          aria-label="Search saved stations"
          className={`${inputClass} pl-9`}
        />
      </label>

      <div className="my-2 flex flex-wrap items-center gap-1.5">
        {filters.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={filter === option}
            onClick={() => onFilterChange(option)}
            className={`rounded-full border px-2.5 py-1 text-[length:var(--ep-text-xs)] font-medium ${
              filter === option
                ? "border-[var(--ep-action-secondary)] bg-[var(--ep-action-secondary)] text-[var(--ep-action-secondary-fg)]"
                : "border-[var(--ep-border)] bg-[var(--ep-bg-card)] text-[var(--ep-text-secondary)]"
            }`}
          >
            {option}
          </button>
        ))}
        <SlidersHorizontal
          aria-hidden="true"
          className="ml-auto size-4 text-[var(--ep-text-secondary)]"
        />
      </div>
      <p className="mb-2 text-[length:var(--ep-text-xs)] text-[var(--ep-text-secondary)]">
        Showing {filteredStations.length} of 8 saved stations
      </p>

      <div className="space-y-2">
        {filteredStations.map((station) => (
          <SavedStationCard
            key={station.name}
            station={station}
            onBookmark={() => onRemove(station.name)}
          />
        ))}
        {filteredStations.length === 0 && (
          <p className={`${cardClass} p-4 text-center text-[length:var(--ep-text-xs)] leading-4 text-[var(--ep-text-secondary)]`}>
            No saved stations match your search.
          </p>
        )}
      </div>
    </>
  );
}

function SavedPaymentMethods({
  empty,
  onAdd,
}: {
  empty: boolean;
  onAdd: () => void;
}) {
  if (empty) {
    return (
      <EmptyState
        icon="payment"
        title="No saved payment methods"
        description="Add a payment method to use for future transactions."
        actionLabel="Add Payment Method"
        onAction={onAdd}
      />
    );
  }

  return (
    <div className="space-y-2">
      <div className="mb-3">
        <h2 className="text-[length:var(--ep-text-base)] leading-6 font-semibold text-[var(--ep-text-primary)]">
          Payment Methods
        </h2>
        <p className="mt-1 text-[length:var(--ep-text-xs)] text-[var(--ep-text-secondary)]">
          Manage your saved payment options.
        </p>
      </div>
      <section>
        <h3 className="mb-1.5 text-[length:var(--ep-text-xs)] font-semibold text-[var(--ep-text-primary)]">
          Saved methods
        </h3>
        <p className="mb-2 text-[length:var(--ep-text-xs)] text-[var(--ep-text-secondary)]">
          Example layout. Placeholders, not real user data.
        </p>
        <div className="space-y-2">
          <PaymentMethodCard
            icon="upi"
            title="UPI"
            details="••••••••@bank"
            caption="UPI ID"
          />
          <PaymentMethodCard
            icon="card"
            title="Credit/Debit Card"
            details="•••• •••• •••• XXXX"
            caption="Card network · Expires MM/YY"
          />
        </div>
      </section>
      <Button
        type="button"
        onClick={onAdd}
        className={`mt-1 h-9 w-full rounded-lg ${primaryButtonClass}`}
      >
        <Plus aria-hidden="true" className="size-4" />
        Add Payment Method
      </Button>
    </div>
  );
}

function ProfileSettingsPage({
  initialView = "profile",
}: ProfileSettingsPageProps) {
  const [view, setView] = useState<SettingsView>(initialView);
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [savedStations, setSavedStations] = useState<Station[]>(stations);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | undefined>();
  const [search, setSearch] = useState("");
  const [stationFilter, setStationFilter] = useState<StationFilter>("All");
  const [chargingPreferences, setChargingPreferences] = useState({
    instant: false,
    auto: false,
  });

  const openTab = (tab: ProfileTab) => {
    if (tab === "personal") {
      setView("profile");
    } else if (tab === "vehicles") {
      setView(vehicles.length > 0 ? "vehicles" : "vehicles-empty");
    } else if (tab === "saved") {
      setView("saved-stations");
    } else {
      setView("payment-methods");
    }
  };

  const startVehicleForm = (vehicle?: Vehicle) => {
    setEditingVehicle(vehicle);
    setView("vehicle-form");
  };

  const saveVehicle = (vehicle: Vehicle) => {
    setVehicles((current) =>
      editingVehicle
        ? current.map((item) =>
            item.registration === editingVehicle.registration ? vehicle : item,
          )
        : [...current, vehicle],
    );
    setEditingVehicle(undefined);
    setView("vehicles");
  };

  const togglePreference = (preference: "instant" | "auto") => {
    setChargingPreferences((current) => ({
      ...current,
      [preference]: !current[preference],
    }));
  };

  const showProfileHeader =
    view === "profile" || view === "saved-stations";

  return (
    <div className="min-h-screen bg-[var(--ep-bg-app)] text-[var(--ep-text-primary)]">
      <MobileHeader hasUnreadNotifications />
      <main className="mx-auto w-full max-w-[390px] px-4 pb-8 pt-4 sm:px-5">
        {showProfileHeader && (
          <>
            <PageHeading />
            <SettingsTabs
              active={view === "saved-stations" ? "saved" : "personal"}
              onSelect={openTab}
            />
          </>
        )}

        {view === "profile" && (
          <div className="space-y-2.5">
            <ProfileContent
              chargingPreferences={chargingPreferences}
              onTogglePreference={togglePreference}
            />
            <ContactDetails />
            <AccountSettings onSelect={openTab} />
            <SecurityBanner />
            <LogoutButton />
          </div>
        )}

        {view === "saved-stations" && (
          <SavedStations
            savedStations={savedStations}
            search={search}
            onSearchChange={setSearch}
            filter={stationFilter}
            onFilterChange={setStationFilter}
            onRemove={(name) =>
              setSavedStations((current) =>
                current.filter((station) => station.name !== name),
              )
            }
          />
        )}

        {view === "vehicles" && (
          <>
            <SubpageHeading
              title="My Vehicles"
              description="Manage your connected vehicles and charging details."
              onBack={() => setView("profile")}
            />
            <div className="space-y-2">
              {vehicles.map((vehicle, index) => (
                <VehicleCard
                  key={vehicle.registration}
                  vehicle={vehicle}
                  featured={index === 0}
                  onSelect={() => startVehicleForm(vehicle)}
                />
              ))}
            </div>
            <Button
              type="button"
              onClick={() => startVehicleForm()}
              className={`mt-2 h-9 w-full rounded-lg ${primaryButtonClass}`}
            >
              <Plus aria-hidden="true" className="size-4" />
              Add Vehicle
            </Button>
          </>
        )}

        {view === "vehicles-empty" && (
          <>
            <SubpageHeading
              title="My Vehicles"
              description="Manage your connected vehicles and charging details."
              onBack={() => setView("profile")}
            />
            <EmptyState
              icon="vehicle"
              title="No vehicles added yet"
              description="Add your electric vehicle to keep your vehicle and charging details together in one place."
              actionLabel="Add Vehicle"
              onAction={() => startVehicleForm()}
            />
          </>
        )}

        {view === "vehicle-form" && (
          <VehicleForm
            key={editingVehicle?.registration ?? "new-vehicle"}
            initialVehicle={editingVehicle}
            onBack={() => setView(vehicles.length > 0 ? "vehicles" : "vehicles-empty")}
            onSave={saveVehicle}
          />
        )}

        {(view === "payment-methods" ||
          view === "payment-methods-empty") && (
          <>
            <SubpageHeading
              title="Payment Methods"
              description="Manage your saved payment options."
              onBack={() => setView("profile")}
            />
            <SavedPaymentMethods
              empty={view === "payment-methods-empty"}
              onAdd={() => setView("payment-methods-empty")}
            />
          </>
        )}
      </main>
      <BottomNavigation />
    </div>
  );
}

export default ProfileSettingsPage;
export type { ProfileSettingsPageProps, SettingsView };
