import { useEffect, useState } from "react";
import { X } from "lucide-react";
import BottomNavigation from "@/components/layout/BottomNavigation";
import DesktopSidebar from "@/components/layout/DesktopSidebar";
import MobileHeader from "@/components/layout/MobileHeader";
import ChargingMap from "@/pages/ChargingMap";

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
          
        <BottomNavigation />
      </div>

      {page === "map" && showNotifications && (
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
    </div>
  );
}

export default App;
