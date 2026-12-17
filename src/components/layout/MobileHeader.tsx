import { Bell, UserRound } from 'lucide-react';

type HeaderProps = {
  onNotificationsClick?: () => void;
  onProfileClick?: () => void;
  hasUnreadNotifications?: boolean;
  notificationsOpen?: boolean;
  className?: string;
};

export default function Header({
  onNotificationsClick,
  onProfileClick,
  hasUnreadNotifications = false,
  notificationsOpen = false,
  className = '',
}: HeaderProps) {
  const isNotificationsPage = window.location.pathname === '/notifications';

  return (
    <header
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
          aria-haspopup="dialog"
          aria-expanded={notificationsOpen}
          aria-current={isNotificationsPage ? 'page' : undefined}
          onClick={onNotificationsClick}
        >
          <Bell aria-hidden="true" size={22} strokeWidth={1.8} />
          {hasUnreadNotifications && <span className="ecoplug-header__notification-dot" />}
        </button>

        <button
          type="button"
          className="ecoplug-header__profile-button"
          aria-label="Profile"
          onClick={onProfileClick}
        >
          <span className="ecoplug-header__avatar">
            <UserRound aria-hidden="true" size={19} strokeWidth={1.9} />
          </span>
        </button>
      </div>
    </header>
  );
}
