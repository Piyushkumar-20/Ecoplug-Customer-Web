import {
  CarFront,
  ChevronLeft,
  CircleHelp,
  Map,
  Route,
  Settings,
  UserRound,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import ChargingIllustration from '@/components/shared/ChargingIllustration';

type SidebarItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const navigationGroups: { title: string; items: SidebarItem[] }[] = [
  {
    title: 'YOUR SPACE',
    items: [
      { label: 'Maps', href: '/maps', icon: Map },
      { label: 'Wallet', href: '/wallet', icon: Wallet },
      { label: 'Trips', href: '/trips', icon: Route },
    ],
  },
  {
    title: 'MY ACCOUNT',
    items: [{ label: 'Your account', href: '/account', icon: UserRound }],
  },
  {
    title: 'SUPPORT',
    items: [
      { label: 'Help & support', href: '/support', icon: CircleHelp },
      { label: 'Settings', href: '/settings', icon: Settings },
    ],
  },
];

function isCurrentPath(pathname: string, href: string) {
  return (
    pathname === href ||
    pathname.startsWith(`${href}/`) ||
    (href === '/maps' &&
      (pathname === '/' ||
        pathname === '/configure-charging' ||
        pathname.startsWith('/chargers/')))
  );
}

export default function DesktopSidebar() {
  const currentPath = window.location.pathname;

  return (
    <aside className="ecoplug-sidebar" aria-label="Desktop sidebar">
      <header className="ecoplug-sidebar__header">
        <a className="ecoplug-sidebar__brand" href="/" aria-label="EcoPlug home">
          <img
            className="ecoplug-sidebar__logo"
            src="/assets/ecoplug-logo.png"
            alt="EcoPlug"
            width="112"
            height="43"
          />
        </a>
        <span className="ecoplug-sidebar__toggle-icon" aria-hidden="true">
          <ChevronLeft size={20} strokeWidth={1.8} />
        </span>
      </header>

      <div className="ecoplug-sidebar__scroll-area">
        <nav className="ecoplug-sidebar__navigation" aria-label="Primary navigation">
          {navigationGroups.map(({ title, items }, groupIndex) => (
            <section className="ecoplug-sidebar__group" key={title}>
              {groupIndex > 0 && (
                <span className="ecoplug-sidebar__divider" aria-hidden="true" />
              )}
              <h2 className="ecoplug-sidebar__section-title">{title}</h2>
              {items.map(({ label, href, icon: Icon }) => {
                const isActive = isCurrentPath(currentPath, href);

                return (
                  <a
                    className={`ecoplug-sidebar__link${isActive ? ' is-active' : ''}`}
                    href={href}
                    key={label}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon
                      className="ecoplug-sidebar__link-icon"
                      size={20}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </a>
                );
              })}
            </section>
          ))}
        </nav>

        <section className="ecoplug-sidebar__promotion" aria-label="EcoPlug message">
          <p className="ecoplug-sidebar__promotion-eyebrow">MADE FOR ELECTRIC</p>
          <h2 className="ecoplug-sidebar__promotion-title">Go further, greener.</h2>
          <p className="ecoplug-sidebar__promotion-copy">Charge up and move forward.</p>
          <ChargingIllustration />
        </section>
      </div>

      <footer className="ecoplug-sidebar__footer">
        <section className="ecoplug-sidebar__vehicle-card" aria-label="Connected vehicle">
          <span className="ecoplug-sidebar__vehicle-icon" aria-hidden="true">
            <CarFront size={20} strokeWidth={1.8} />
          </span>
          <div className="ecoplug-sidebar__vehicle-details">
            <p className="ecoplug-sidebar__vehicle-title">Your EV, connected</p>
            <div className="ecoplug-sidebar__vehicle-status">
              <span className="ecoplug-sidebar__connection-dot" aria-hidden="true" />
              <p>Tata Nexon EV · CCS2</p>
            </div>
          </div>
        </section>
      </footer>
    </aside>
  );
}