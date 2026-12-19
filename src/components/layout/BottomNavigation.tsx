import { Map, Route, UserRound, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const navigationItems: NavigationItem[] = [
  { label: "Maps", href: "/maps", icon: Map },
  { label: "Wallet", href: "/wallet", icon: Wallet },
  { label: "Trips", href: "/trips", icon: Route },
  { label: "Profile", href: "/account", icon: UserRound },
];

export default function BottomNavigation() {
  const currentPath = window.location.pathname;

  return (
    <nav className="ecoplug-bottom-nav" aria-label="Primary navigation">
      {navigationItems.map(({ label, href, icon: Icon }) => {
        const isActive =
          currentPath === href ||
          currentPath.startsWith(`${href}/`) ||
          (label === "Profile" &&
            ["/profile", "/settings"].some(
              (path) =>
                currentPath === path || currentPath.startsWith(`${path}/`),
            )) ||
          (label === "Maps" &&
            (currentPath === "/" ||
              currentPath === "/maps" ||
              currentPath === "/configure-charging" ||
              currentPath.startsWith("/chargers/")));

        return (
          <a
            key={label}
            className={`ecoplug-bottom-nav__item${isActive ? " is-active" : ""}`}
            href={href}
            aria-current={isActive ? "page" : undefined}
          >
            <span className="ecoplug-bottom-nav__icon-area" aria-hidden="true">
              <Icon
                className="ecoplug-bottom-nav__icon"
                size={22}
                strokeWidth={1.8}
              />
            </span>
            <span className="ecoplug-bottom-nav__label">{label}</span>
          </a>
        );
      })}
    </nav>
  );
}
