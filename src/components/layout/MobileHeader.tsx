import { Bell, UserRound } from 'lucide-react';

type HeaderProps = {
  onNotificationsClick?: () => void;
  onProfileClick?: () => void;
  hasUnreadNotifications?: boolean;
  className?: string;
};

/** EcoPlug customer application header, based on Figma node 2964:117537. */
export default function Header({
  onNotificationsClick,
  onProfileClick,
  hasUnreadNotifications = false,
  className = '',
}: HeaderProps) {
  return (
    <header
      data-node-id="2964:117537"
      className={`ecoplug-header ${className}`.trim()}
    >
      <a className="ecoplug-header__brand" href="/" aria-label="EcoPlug home">
        <img
          className="ecoplug-header__logo"
          src="/assets/ecoplug-logo.png"
          alt="EcoPlug"
          width="112"
          height="43"
        />
      </a>

      <div className="ecoplug-header__actions">
        <button
          type="button"
          className="ecoplug-header__icon-button"
          aria-label={hasUnreadNotifications ? 'Notifications, unread' : 'Notifications'}
          onClick={onNotificationsClick}
          data-node-id="2964:117545"
        >
          <Bell aria-hidden="true" size={22} strokeWidth={1.8} />
          {hasUnreadNotifications && <span className="ecoplug-header__notification-dot" />}
        </button>

        <button
          type="button"
          className="ecoplug-header__profile-button"
          aria-label="Profile"
          onClick={onProfileClick}
          data-node-id="2964:117549"
        >
          <span className="ecoplug-header__avatar">
            <UserRound aria-hidden="true" size={19} strokeWidth={1.9} />
          </span>
        </button>
      </div>
    </header>
  );
}
