import { useEffect, useState } from "react";
import { X } from "lucide-react";
import BottomNavigation from "@/components/layout/BottomNavigation";
import DesktopSidebar from "@/components/layout/DesktopSidebar";
import MobileHeader from "@/components/layout/MobileHeader";
import ChargingMap from "@/pages/ChargingMap";
import ProfileSettingsPage from "@/pages/profile&setting";

type AppPage = "map" | "profile";

function App() {
  const [showNotifications, setShowNotifications] = useState(false);
  const [page, setPage] = useState<AppPage>(
    window.location.pathname === "/account" ? "profile" : "map",
  );

  useEffect(() => {
    const handlePopState = () => {
      setPage(window.location.pathname === "/account" ? "profile" : "map");
      setShowNotifications(false);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const openProfile = () => {
    if (window.location.pathname !== "/account") {
      window.history.pushState(null, "", "/account");
    }
    setShowNotifications(false);
    setPage("profile");
  };

  return (
    <div
      className={`ecoplug-app-shell min-h-screen bg-background text-foreground ${
        page === "map" ? "ecoplug-app-shell--map" : ""
      }`}
    >
      <DesktopSidebar />

      <div className="ecoplug-app-content">
        {page === "profile" ? (
          <ProfileSettingsPage />
        ) : (
          <>
            <MobileHeader
              hasUnreadNotifications
              onNotificationsClick={() =>
                setShowNotifications((open) => !open)
              }
              onProfileClick={openProfile}
            />
            <ChargingMap />
            <BottomNavigation />
          </>
        )}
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
