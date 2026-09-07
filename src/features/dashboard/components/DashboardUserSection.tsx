import { getDashboardUserAgendas } from "@/features/agenda/api/getDashboardUserAgendas";
import DashboardMetrics from "./user/DashboardMetrics";
import NearestAgendas from "./user/NearestAgendas";

export default async function DashboardUserSection() {
  const agendas = await getDashboardUserAgendas();

  return (
    <div className="space-y-6">
      <DashboardMetrics />
      <NearestAgendas agendas={agendas} />
    </div>
  );
}
