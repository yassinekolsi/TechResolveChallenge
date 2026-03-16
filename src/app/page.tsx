import { getLiveAlerts, getIncidentHistory } from "@/app/actions/incidents";
import { LiveAlertsDashboard } from "@/components/LiveAlertsDashboard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const initialAlerts = await getLiveAlerts();
  const initialHistory = await getIncidentHistory();

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-zinc-100">
      <LiveAlertsDashboard
        initialAlerts={initialAlerts}
        initialHistory={initialHistory}
      />
    </div>
  );
}
