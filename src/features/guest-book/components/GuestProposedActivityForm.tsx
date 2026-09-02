"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2Icon, AlertCircle } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import TurnstileWidget from "@/components/TurnstileWidget";
import { submitGuestActivityAction } from "../actions/submitGuestActivity.action";

export default function GuestProposedActivityForm() {
  const [show, setShow] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors([]);

    const formElement = e.currentTarget;
    const formData = new FormData(formElement);
    const res = await submitGuestActivityAction(formData);

    setIsLoading(false);
    if (res.success) {
      setDone(true);
      formElement.reset();
      setTimeout(() => setDone(false), 3000);
    } else {
      setErrors(res.errors || ["Gagal mengirim usulan kegiatan."]);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        className="mx-4 mb-4 sm:hidden"
        onClick={() => setShow(!show)}
      >
        {show ? "Tutup Form" : "Ajukan Ide Kegiatan"}
      </Button>
      <div className={`${show ? "block" : "hidden"} sm:block`}>
        <CardContent className="space-y-4">
          {done && (
            <Alert className="border-green-200 bg-green-50 text-green-900">
              <CheckCircle2Icon />
              <AlertTitle>Berhasil mengajukan ide</AlertTitle>
              <AlertDescription>
                Terima kasih atas ide kegiatan yang Anda berikan!
              </AlertDescription>
            </Alert>
          )}
          {errors.length > 0 && (
            <Alert className="border-rose-200 bg-rose-50 text-rose-900">
              <AlertCircle className="size-4" />
              <AlertTitle>Gagal mengirim</AlertTitle>
              <AlertDescription>
                <ul className="list-disc pl-4 text-xs">
                  {errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}
          <form
            id="guest-activity"
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="guest_contact">Kontak *</Label>
              <Input
                disabled={isLoading}
                id="guest_contact"
                name="guest_contact"
                required
                placeholder="nomor wa atau email"
              />
              <p className="text-xs text-neutral-500">
                * Otomatis kami anonimkan di daftar ide kegiatan warga.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Deskripsi Ide *</Label>
              <Textarea
                disabled={isLoading}
                id="description"
                name="description"
                required
                rows={3}
                placeholder="Ceritakan ide kegiatan, target peserta, kebutuhan..."
              />
            </div>
            <TurnstileWidget
              hidden
              action="guest-propose-activity"
              resetKey={done ? "done-reset" : "dont-reset"}
            />
          </form>
        </CardContent>
        <CardFooter className="mt-4">
          <Button
            form="guest-activity"
            type="submit"
            disabled={isLoading}
            size="lg"
          >
            {isLoading ? "Mengirim..." : "Kirim Ide"}
          </Button>
        </CardFooter>
      </div>
    </>
  );
}
