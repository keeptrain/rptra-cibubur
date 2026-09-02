import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getGuestActivityIdeasService } from "../actions/services";

function anon(contact: string) {
  const c = contact.trim();
  if (!c) return "Anonim";
  if (c.includes("@")) {
    const [local, domain] = c.split("@");
    return `${local.slice(0, 3)}****@${domain}`;
  }
  return `${c.slice(0, 3)}****`;
}

function timeAgo(dateString: string): string {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 1) return "Baru saja";
    if (diffHours < 24) return `${diffHours} jam lalu`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Kemarin";
    return `${diffDays} hari lalu`;
  } catch {
    return "Baru saja";
  }
}

export default async function GuestActivityList() {
  const ideas = await getGuestActivityIdeasService(20);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">Ide Kegiatan Warga</CardTitle>
        <Badge variant="secondary">{ideas.length} ide</Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        {ideas.length === 0 ? (
          <p className="text-muted-foreground py-6 text-center text-xs">
            Belum ada usulan kegiatan dari warga. Jadilah yang pertama!
          </p>
        ) : (
          ideas.map((item) => (
            <div key={item.id} className="space-y-2 rounded-xl border p-4">
              <div className="flex items-start justify-between">
                <Badge variant="outline" className="mt-1">
                  oleh {anon(item.guestContact)}{" "}
                </Badge>
                <span className="text-muted-foreground shrink-0 text-xs">
                  {timeAgo(item.createdAt)}
                </span>
              </div>
              <p className="text-muted-foreground text-sm">
                {item.description}
              </p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
