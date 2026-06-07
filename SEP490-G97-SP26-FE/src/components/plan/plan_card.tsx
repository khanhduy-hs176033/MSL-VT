"use client";

import React from "react";
import Image from "next/image";
import { Plan } from "@/model/plan";

interface PlanCardProps {
  plan: Plan;
  onBook?: (id: number) => void;
}

const PlanCard: React.FC<PlanCardProps> = ({ plan, onBook }) => {
  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const time = date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const day = date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    return { time, day };
  };

  const start = formatDateTime(plan.startTime);
  const namePlan = plan.routeName;
  const statusLower = plan.status.toLowerCase();
  const isActive = statusLower === "active" || statusLower === "hoạt động";
  const isPending = statusLower === "pending" || statusLower === "tạm dừng";

  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">

      {/* Thumbnail */}
      <div className="relative h-44 overflow-hidden bg-slate-100">
        <Image
          src="/images/bus3.png"
          alt={`thumbnail ${plan.id}`}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent" />

        {/* Status badge trên ảnh */}
        <div className="absolute right-3 top-3">
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold backdrop-blur-sm ${
              isActive
                ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                : isPending
                  ? "bg-amber-100 text-amber-700 border border-amber-200"
                  : "bg-red-100 text-red-600 border border-red-200"
            }`}
          >
            {plan.status.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Card body */}
      <div className="p-5">
        {/* Code */}
        <span className="text-xs font-bold uppercase tracking-[0.15em] text-blue-600">
          {plan.code || `LT-${plan.id}`}
        </span>

        {/* Route name */}
        <h3 className="mb-3 mt-1.5 line-clamp-1 text-lg font-bold text-slate-800">
          {namePlan}
        </h3>

        {/* Time */}
        <div className="mb-4 flex items-center gap-2 text-sm text-slate-400">
          <svg
            className="h-3.5 w-3.5 flex-shrink-0 text-slate-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
          <span>
            {start.time} · {start.day}
          </span>
        </div>

        {/* Divider */}
        <div className="mb-4 h-px w-full bg-slate-100" />

        {/* Book button */}
        <button
          type="button"
          disabled={!isActive}
          onClick={() => onBook && onBook(plan.id)}
          className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold uppercase tracking-wider transition-all duration-300 ${
            isActive
              ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-500/20 hover:-translate-y-0.5 hover:shadow-blue-500/35"
              : "cursor-not-allowed bg-slate-100 text-slate-400"
          }`}
        >
          Đặt vé
          <svg
            className="h-3 w-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth="2.5"
          >
            <path d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default PlanCard;
