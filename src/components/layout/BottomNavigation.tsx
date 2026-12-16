import mapsIcon from '@/assets/bottom-nav-maps.svg';
import walletIcon from '@/assets/bottom-nav-wallet.svg';
import tripsIcon from '@/assets/bottom-nav-trips.svg';
import supportIcon from '@/assets/bottom-nav-support.svg';

const navigationItems = [
  { label: 'Maps', href: '/maps', icon: mapsIcon, iconNodeId: '2836:114835' },
  { label: 'Wallet', href: '/wallet', icon: walletIcon, iconNodeId: '2836:114840' },
  { label: 'Trips', href: '/trips', icon: tripsIcon, iconNodeId: '2836:114845' },
  { label: 'Support', href: '/support', icon: supportIcon, iconNodeId: '2836:114852' },
];

export default function BottomNavigation() {
  const currentPath = window.location.pathname;

  return (
    <nav
      className="ecoplug-bottom-nav"
      aria-label="Primary navigation"
      data-node-id="2836:114832"
    >
      {navigationItems.map(({ label, href, icon, iconNodeId }) => {
        const isActive =
          currentPath === href ||
          currentPath.startsWith(`${href}/`) ||
          (label === 'Maps' && currentPath === '/');

        return (
          <a
            key={label}
            className={`ecoplug-bottom-nav__item${isActive ? ' is-active' : ''}`}
            href={href}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className="ecoplug-bottom-nav__icon-area">
              <img
                className="ecoplug-bottom-nav__icon"
                src={icon}
                alt=""
                aria-hidden="true"
                data-node-id={iconNodeId}
              />
            </span>
            <span className="ecoplug-bottom-nav__label">{label}</span>
          </a>
        );
      })}
    </nav>
  );
}
