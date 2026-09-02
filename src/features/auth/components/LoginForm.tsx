"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import EmailStep from "./EmailStep";
import OtpStep from "./OtpStep";
import { STATIC_ENV } from "@/lib/static-env";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";

export default function LoginForm() {
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");

  const handleEmailSuccessNext = (submittedEmail: string) => {
    setEmail(submittedEmail);
    setStep("otp");
  };

  const handleBackToEmail = () => {
    setStep("email");
  };

  return (
    <>
      {/* STEP INDICATOR TABS */}
      <div className="mx-6 rounded-xl bg-zinc-100 p-1 sm:mx-8">
        <div className="grid grid-cols-2 gap-1">
          {/* Tab 1: Email */}
          <Button
            type="button"
            variant={step === "email" ? "outline" : "ghost"}
            size="sm"
            onClick={handleBackToEmail}
            disabled={step === "otp"}
            className="w-full"
          >
            01 — Email
          </Button>

          {/* Tab 2: OTP */}
          <Button
            type="button"
            variant={step === "otp" ? "outline" : "ghost"}
            size="sm"
            onClick={() => email && setStep("otp")}
            disabled={!email}
            className="w-full"
          >
            02 — Kode OTP
          </Button>
        </div>
      </div>

      {/* FORM STEP CONTENT BODY */}
      <div className="p-6 sm:p-8">
        {step === "email" ? (
          <>
            <EmailStep
              defaultEmail={email}
              onSuccessNext={handleEmailSuccessNext}
            />
            {!STATIC_ENV.isProduction && (
              <NativeSelect
                className="mt-6 w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              >
                <NativeSelectOption value="" disabled>
                  Pilih user
                </NativeSelectOption>
                <NativeSelectOption value="admin@gmail.com">
                  Admin
                </NativeSelectOption>
                <NativeSelectOption value="cgilang02@gmail.com">
                  User
                </NativeSelectOption>
              </NativeSelect>
            )}
          </>
        ) : (
          <OtpStep email={email} onBackToEmail={handleBackToEmail} />
        )}
      </div>
    </>
  );
}
