import type { ReactNode } from "react";
import Image from "next/image";
import { FACILITIES, type FacilityItem } from "../constants/facilities";
import { cn } from "@/lib/utils";

const ASSETS: Record<string, string> = {
  playground: "/assets/undraw_toy-car_on9j.svg",
  literacy: "/assets/undraw_open-book_pet1.svg",
  sports: "/assets/undraw_goal_v712.svg",
  nature: "/assets/undraw_gardening_jck1.svg",
  community: "/assets/undraw_casual-chat_4byz.svg",
};

export default function FacilitiesSection() {
  return (
    <section id="facilities" className="scroll-mt-16 overflow-x-clip py-14">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <FacilityShowcase
          header={
            <div className="max-w-md">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest text-primary uppercase">
                <span className="size-2 bg-primary" /> FASILITAS
              </span>
              <h2 className="mt-3 text-3xl leading-[1.12] font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem]">
                Lima zona <span className="font-semibold text-primary italic">untuk tumbuh</span>{" "}
                bersama
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-zinc-500 sm:text-[15px]">
                Lima ruang publik ramah anak yang dirancang untuk bermain, belajar, berolahraga, dan
                mempererat kebersamaan warga setiap hari.
              </p>
            </div>
          }
        />
      </div>
    </section>
  );
}

type CardVariant = "left" | "top-left" | "top-center";

function FacilityCard({
  item,
  variant = "left",
  className,
}: {
  item: FacilityItem;
  variant?: CardVariant;
  className?: string;
}) {
  const imageSrc = ASSETS[item.id] || "/assets/undraw_open-book_pet1.svg";
  const isTopCenter = variant === "top-center";
  const isTopLeft = variant === "top-left";

  return (
    <div
      className={cn(
        "relative pt-10 sm:pt-0",
        !isTopCenter && "sm:pl-12 lg:pl-14",
        isTopLeft && "sm:pt-8",
        isTopCenter && "sm:pt-14",
        className,
      )}
    >
      <article
        className={cn(
          "group relative rounded-2xl border border-neutral-200/90 bg-white transition-all duration-300 hover:border-neutral-300 hover:shadow-[0_18px_40px_-20px_rgba(15,23,42,0.12)]",
          isTopCenter
            ? "px-6 pt-20 pb-8 text-center sm:px-10 sm:pt-24 sm:pb-10"
            : "px-6 pt-20 pb-7 sm:py-10 sm:pr-8 sm:pl-36 lg:py-11 lg:pr-9 lg:pl-40",
        )}
      >
        <div
          className={cn(
            "pointer-events-none absolute z-10 transition-transform duration-300 group-hover:-translate-y-1",
            isTopCenter
              ? "-top-10 left-1/2 h-28 w-44 -translate-x-1/2 sm:-top-14 sm:h-34 sm:w-52"
              : isTopLeft
                ? "-top-10 left-1/2 h-28 w-44 -translate-x-1/2 sm:-top-10 sm:-left-12 sm:h-36 sm:w-44 sm:translate-x-0"
                : "-top-10 left-1/2 h-28 w-44 -translate-x-1/2 sm:top-1/2 sm:-left-12 sm:h-36 sm:w-44 sm:translate-x-0 sm:-translate-y-1/2",
          )}
        >
          <Image
            src={imageSrc}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 176px, 208px"
            className={cn(
              "object-contain drop-shadow-[0_12px_18px_rgba(15,23,42,0.08)]",
              variant === "left" && "sm:-rotate-3",
              isTopLeft && "sm:rotate-2",
            )}
          />
        </div>

        <div className={cn("relative", isTopCenter && "mx-auto max-w-md")}>
          <h3 className="text-xl leading-snug font-bold tracking-tight text-slate-900 sm:text-2xl">
            {item.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-zinc-500">{item.desc}</p>
        </div>
      </article>
    </div>
  );
}

export function FacilityShowcase({ header }: { header?: ReactNode }) {
  const [playground, literacy, sports, nature, community] = FACILITIES;

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-16">
      <div className="flex flex-col gap-12 lg:gap-16">
        {header}
        {playground && <FacilityCard item={playground} variant="left" />}
        {sports && <FacilityCard item={sports} variant="left" />}
      </div>

      <div className="flex flex-col gap-12 lg:gap-20 lg:pt-8">
        {literacy && <FacilityCard item={literacy} variant="top-left" />}
        {nature && <FacilityCard item={nature} variant="left" className="lg:mt-4" />}
      </div>

      {community && (
        <div className="lg:col-span-2 lg:mx-auto lg:w-full lg:max-w-[calc(50%-1.5rem)] lg:pt-2">
          <FacilityCard item={community} variant="top-center" />
        </div>
      )}
    </div>
  );
}
