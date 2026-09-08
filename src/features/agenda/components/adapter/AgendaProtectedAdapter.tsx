import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPinIcon, UserIcon } from "lucide-react";
import Link from "next/link";

export function AgendaProtectedAdapter() {
  return (
    <Card>
      <CardHeader className="hidden"></CardHeader>
      <CardContent className="flex justify-between">
        <div className="flex flex-col gap-2">
          <CardTitle className="text-medium hover:underline">
            <Link href="asa">Judul</Link>
          </CardTitle>
          <span className="flex items-center gap-4">
            <MapPinIcon className="text-muted-foreground size-4" /> Lokasi
          </span>
          <span className="flex items-center gap-4">
            <UserIcon className="text-muted-foreground size-4" /> Lokasi
          </span>
        </div>
        <div className="flex flex-col items-center rounded-xl border p-4 py-2">
          <span className="text-sm font-semibold">20</span>
          <span className="text-muted-foreground text-sm">Mon</span>
          <span className="text-muted-foreground text-sm">16.00 - 18.00</span>
        </div>
      </CardContent>
    </Card>
  );
}
