"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toggleAttendanceAction } from "../actions/attendingAction.action";
import { Check, UserPlus } from "lucide-react";

interface AttendanceButtonProps {
  agendaId: string;
  isAttending: boolean;
  size?: "default" | "sm" | "lg" | "icon";
  variant?: "default" | "outline" | "secondary" | "ghost" | "link";
  className?: string;
}

export default function AttendanceButton({
  agendaId,
  isAttending,
  size = "sm",
  className,
}: AttendanceButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      await toggleAttendanceAction(agendaId);
    });
  };

  if (isAttending) {
    return (
      <Button
        type="button"
        size={size}
        variant="secondary"
        disabled={isPending}
        onClick={handleToggle}
        className={`bg-emerald-50 text-emerald-700 hover:bg-rose-50 hover:text-rose-700 ${className || ""}`}
      >
        <Check className="mr-1 size-3.5" />
        {isPending ? "Memproses..." : "Terdaftar (Batal?)"}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      size={size}
      disabled={isPending}
      onClick={handleToggle}
      className={`bg-emerald-600 text-white hover:bg-emerald-700 ${className || ""}`}
    >
      <UserPlus className="mr-1 size-3.5" />
      {isPending ? "Memproses..." : "Ikuti"}
    </Button>
  );
}
