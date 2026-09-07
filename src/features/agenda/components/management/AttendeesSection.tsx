import { cookies } from "next/headers";
import { getAgendaAttendeesAdminService } from "../../actions/_services";
import { Users, Mail, Clock } from "lucide-react";

interface AttendeesModalProps {
  agendaId: string;
}

export default async function AttendeesSection({
  agendaId,
}: AttendeesModalProps) {
  const cookieStore = await cookies();
  let attendees: Array<{
    id: string;
    userId: string;
    email: string | null;
    createdAt: string;
  }> = [];
  try {
    attendees = await getAgendaAttendeesAdminService(agendaId, cookieStore);
  } catch {
    attendees = [];
  }

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
        <h4 className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase">
          <Users className="size-4 text-slate-500" />
          Daftar Warga yang Hadir ({attendees.length})
        </h4>
      </div>

      {attendees.length === 0 ? (
        <p className="text-xs text-slate-500">
          Belum ada pengguna yang mendaftar hadir pada agenda ini.
        </p>
      ) : (
        <div className="max-h-48 divide-y divide-slate-200/60 overflow-y-auto">
          {attendees.map((attendee, idx) => (
            <div
              key={attendee.id}
              className="flex items-center justify-between py-2 text-xs"
            >
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <span className="text-slate-400">{idx + 1}.</span>
                <Mail className="size-3 text-slate-400" />
                {attendee.email || "Pengguna Terdaftar"}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-slate-400">
                <Clock className="size-3" />
                {new Date(attendee.createdAt).toLocaleDateString("id-ID", {
                  day: "2-digit",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
