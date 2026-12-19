import { lazy, Suspense } from "react";
import { chargingSessionPreview } from "@/data/chargingSessionPreview";

const ChargingSessionPage = lazy(() => import("@/pages/ChargingSession"));

interface ChargingSessionPreviewProps {
  mode: "active" | "receipt";
}

function ChargingSessionPreview({ mode }: ChargingSessionPreviewProps) {
  const session =
    mode === "active"
      ? chargingSessionPreview.active
      : chargingSessionPreview.completed;

  return (
    <Suspense
      fallback={
        <main className="charging-session-page">
          <div className="charging-session-page__empty" role="status">
            Loading charging session preview…
          </div>
        </main>
      }
    >
      <ChargingSessionPage
        session={session}
        onStopSession={
          mode === "active"
            ? async () => chargingSessionPreview.completed
            : undefined
        }
      />
    </Suspense>
  );
}

export default ChargingSessionPreview;
