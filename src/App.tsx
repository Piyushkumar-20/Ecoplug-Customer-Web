<<<<<<< HEAD
import { useState } from 'react';
import { UserRound, X } from 'lucide-react';
import BottomNavigation from '@/components/layout/BottomNavigation';
import DesktopSidebar from '@/components/layout/DesktopSidebar';
import MobileHeader from '@/components/layout/MobileHeader';
import SearchField from '@/components/shared/SearchField';
import { ErrorState } from '@/components/feedback/ErrorState';
=======
import { useState } from "react";
import { UserRound, X } from "lucide-react";
import BottomNavigation from "@/components/layout/BottomNavigation";
import DesktopSidebar from "@/components/layout/DesktopSidebar";
import MobileHeader from "@/components/layout/MobileHeader";
import ChargingMap from "@/pages/ChargingMap";
>>>>>>> b50c395bb7218ab221c5071de7e94ad7b861e851

function App() {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <div className="ecoplug-app-shell ecoplug-app-shell--map min-h-screen bg-background text-foreground">
      <DesktopSidebar />

      <div className="ecoplug-app-content">
        <MobileHeader
          hasUnreadNotifications
          onNotificationsClick={() => {
            setShowProfile(false);
            setShowNotifications((open) => !open);
          }}
          onProfileClick={() => {
            setShowNotifications(false);
            setShowProfile(true);
          }}
        />

        <ChargingMap />

<<<<<<< HEAD
        <main className="mx-auto max-w-7xl px-6 py-10">
          <SearchField
            placeholder="Search station or location"
            onFilterClick={() => { }}
          />
<ErrorState
  variant="page"
  title="Unable to load stations"
  description="Check your connection and try again."
  actionLabel="Try again"
  onRetry={() => window.location.reload()}
/>
        </main>
=======
        <BottomNavigation />
>>>>>>> b50c395bb7218ab221c5071de7e94ad7b861e851
      </div>

      {showNotifications && (
        <>
          <button
            className="fixed inset-0 z-30 cursor-default"
            aria-label="Close notifications"
            onClick={() => setShowNotifications(false)}
          />
          <section
            className="ecoplug-header-popover"
            aria-label="Notifications"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Notifications</h2>
              <button
                className="rounded-md p-1 text-muted-foreground hover:bg-muted"
                aria-label="Close notifications"
                onClick={() => setShowNotifications(false)}
              >
                <X size={18} />
              </button>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              You’re all caught up.
            </p>
          </section>
        </>
      )}

      {showProfile && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/20 p-4"
          role="presentation"
          onClick={() => setShowProfile(false)}
        >
          <section
            className="w-full max-w-sm rounded-2xl border bg-card p-6 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="profile-title" className="text-lg font-bold">
                Profile
              </h2>
              <button
                className="rounded-md p-1 text-muted-foreground hover:bg-muted"
                aria-label="Close profile"
                onClick={() => setShowProfile(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-[18px] bg-[#edf3fb] text-[#172b4d]">
                <UserRound size={21} />
              </span>
              <div>
                <p className="font-semibold">Your account</p>
                <p className="text-sm text-muted-foreground">
                  Manage your profile and preferences.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
