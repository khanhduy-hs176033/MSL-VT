"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PlanExtended } from "@/model/plan";
import { planService } from "@/services/planService";
import { getStations, Station } from "@/services/station.service";
import PlanCard from "@/components/plan/plan_card";
import { DatePicker, Select, message } from "antd";
import { CaretDownOutlined, SearchOutlined } from "@ant-design/icons";
import dayjs, { Dayjs } from "dayjs";

const removeAccents = (str: string): string => {
  return str
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
};

function ListPlanContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [plans, setPlans] = useState<PlanExtended[]>([]);
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [searchInput, setSearchInput] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 9;

  const departureId = useMemo((): number | undefined => {
    const dep = searchParams?.get("dep");
    return dep ? Number(dep) : undefined;
  }, [searchParams]);

  const destinationId = useMemo((): number | undefined => {
    const des = searchParams?.get("des");
    return des ? Number(des) : undefined;
  }, [searchParams]);

  const dateInput = useMemo((): string | null => {
    return searchParams?.get("date") || null;
  }, [searchParams]);

  useEffect((): void => {
    const loadData = async (): Promise<void> => {
      try {
        const data = await planService.getListPlans();
        let plansData: PlanExtended[] = [];
        if (Array.isArray(data)) {
          plansData = data;
        } else if (data && typeof data === "object" && "plans" in data) {
          plansData = data.plans as PlanExtended[];
        }
        setPlans(plansData);

        const stationRes = await getStations();
        setStations(stationRes.stations || []);

        setLoading(false);
      } catch {
        message.error("Không thể tải dữ liệu");
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const stationOptions = stations.map((s) => {
    const stationData = s as { cityName?: string };
    return {
      value: s.id,
      label: `${s.name}${stationData.cityName ? ` - ${stationData.cityName}` : ""}`,
    };
  });

  const filteredPlans = useMemo((): PlanExtended[] => {
    const today = dayjs().startOf("day");

    return plans.filter((p: PlanExtended) => {
      const isActive = p.status === "ACTIVE";
      const planDate = dayjs(p.startTime);
      const isFromToday =
        planDate.isValid() && !planDate.isBefore(today, "day");

      const namePlan = (p.routeName || "").toLowerCase();
      const normalizedSearch = removeAccents(namePlan);
      const normalizedQuery = removeAccents(searchInput.toLowerCase());
      const matchesSearch = normalizedSearch.includes(normalizedQuery);

      const sortedStations = p.stations
        ? [...p.stations].sort(
            (a: { order?: number }, b: { order?: number }) =>
              (a.order || 0) - (b.order || 0),
          )
        : [];

      let matchesDeparture = true;
      if (departureId !== undefined) {
        const firstStation = sortedStations[0];
        matchesDeparture = firstStation?.stationId === departureId;
      }

      let matchesDestination = true;
      if (destinationId !== undefined) {
        const lastStation = sortedStations[sortedStations.length - 1];
        matchesDestination = lastStation?.stationId === destinationId;
      }

      const matchesDate = dateInput
        ? dayjs(p.startTime).format("YYYY-MM-DD") === dateInput
        : true;

      return (
        isActive &&
        isFromToday &&
        matchesSearch &&
        matchesDeparture &&
        matchesDestination &&
        matchesDate
      );
    });
  }, [searchInput, departureId, destinationId, dateInput, plans]);

  const paginatedPlans = useMemo((): PlanExtended[] => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredPlans.slice(startIndex, startIndex + pageSize);
  }, [filteredPlans, currentPage]);

  const totalPages = Math.ceil(filteredPlans.length / pageSize);

  const handleBooking = (id: number): void => {
    router.push(`/home/ticket?planId=${id}`);
  };

  const updateFilterParam = (
    key: string,
    value: string | number | null | undefined,
  ): void => {
    const currentParams = new URLSearchParams(searchParams?.toString() || "");
    if (value !== undefined && value !== null && value !== "") {
      currentParams.set(key, String(value));
    } else {
      currentParams.delete(key);
    }
    currentParams.set("page", "1");
    router.push(`/home/plan?${currentParams.toString()}`);
    setCurrentPage(1);
  };

  const hasActiveFilter =
    searchInput ||
    departureId !== undefined ||
    destinationId !== undefined ||
    dateInput;

  return (
    <div className="min-h-screen bg-slate-50">

      {/* PAGE HEADER */}
      <div className="border-b border-slate-200 bg-white px-6 py-5 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push("/home")}
                className="flex items-center gap-1.5 text-base font-medium text-slate-400 transition-colors hover:text-blue-600"
              >
                ← Trang chủ
              </button>
              <span className="text-slate-200">|</span>
              <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
                Lịch Trình Xe
              </h1>
            </div>
            <p className="hidden text-base text-slate-400 md:block">
              Chọn lịch trình phù hợp với hành trình của bạn
            </p>
          </div>
        </div>
      </div>

      {/* FILTER CARD */}
      <div className="border-b border-slate-200 bg-white px-6 py-6 shadow-sm md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">

            {/* Card header */}
            <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-6 py-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 shadow-sm shadow-blue-500/20">
                <SearchOutlined className="text-sm text-white" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
                  Bộ lọc
                </p>
                <p className="text-sm text-slate-400">
                  Tìm lịch trình phù hợp
                </p>
              </div>
              {hasActiveFilter && (
                <button
                  onClick={() => {
                    setSearchInput("");
                    setCurrentPage(1);
                    router.push("/home/plan");
                  }}
                  className="ml-auto text-sm font-bold text-blue-600 transition-colors hover:text-blue-800"
                >
                  Xóa bộ lọc ×
                </button>
              )}
            </div>

            {/* Inputs */}
            <div className="px-6 py-6">
              <div className="grid grid-cols-1 items-end gap-5 md:grid-cols-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500">
                    Tuyến đường
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập tên tuyến..."
                    value={searchInput}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      setSearchInput(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="h-10 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400 transition-all hover:border-blue-400 focus:border-blue-500 focus:shadow-[0_0_0_2px_rgba(5,145,255,0.1)]"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500">
                    Điểm đi
                  </label>
                  <Select
                    showSearch
                    allowClear
                    placeholder="Chọn điểm đi"
                    size="large"
                    className="w-full"
                    options={stationOptions}
                    value={departureId}
                    onChange={(val: number | undefined) => {
                      updateFilterParam("dep", val);
                    }}
                    optionFilterProp="label"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500">
                    Điểm đến
                  </label>
                  <Select
                    showSearch
                    allowClear
                    placeholder="Chọn điểm đến"
                    size="large"
                    className="w-full"
                    options={stationOptions}
                    value={destinationId}
                    onChange={(val: number | undefined) => {
                      updateFilterParam("des", val);
                    }}
                    optionFilterProp="label"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500">
                    Ngày đi
                  </label>
                  <DatePicker
                    format="DD/MM/YYYY"
                    size="large"
                    placeholder="Chọn ngày"
                    className="w-full"
                    value={dateInput ? dayjs(dateInput) : null}
                    disabledDate={(current: Dayjs) => {
                      return current
                        ? current.isBefore(dayjs().startOf("day"), "day")
                        : false;
                    }}
                    onChange={(date: Dayjs | null) => {
                      updateFilterParam(
                        "date",
                        date ? date.format("YYYY-MM-DD") : null,
                      );
                    }}
                    suffixIcon={<CaretDownOutlined />}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RESULTS */}
      <div className="px-6 py-6 md:px-12">
        <div className="mx-auto max-w-7xl">

          {loading ? (
            <div className="flex h-52 items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                <p className="text-sm font-medium text-slate-400">
                  Đang tải lịch trình...
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Plan cards */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {paginatedPlans.map((p) => (
                  <PlanCard key={p.id} plan={p} onBook={handleBooking} />
                ))}
              </div>

              {/* Empty state */}
              {filteredPlans.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-20">
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                    <SearchOutlined className="text-xl text-slate-400" />
                  </div>
                  <p className="text-base font-semibold text-slate-500">
                    Không tìm thấy lịch trình phù hợp.
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Thử thay đổi bộ lọc hoặc chọn ngày khác.
                  </p>
                </div>
              )}

              {/* Bottom bar: đếm kết quả (trái) + phân trang (phải) */}
              <div className="mt-8 flex items-center justify-between pb-8">
                <p className="text-base text-slate-400">
                  Hiển thị{" "}
                  <span className="font-semibold text-slate-600">
                    {paginatedPlans.length}
                  </span>{" "}
                  /{" "}
                  <span className="font-semibold text-slate-600">
                    {filteredPlans.length}
                  </span>{" "}
                  lịch trình
                </p>

                {totalPages > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((prev) => prev - 1)}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 shadow-sm transition-all hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      ← Trước
                    </button>

                    {[...Array(totalPages)].map((_, index) => {
                      const pageNumber = index + 1;
                      const isActivePage = currentPage === pageNumber;
                      return (
                        <button
                          key={pageNumber}
                          onClick={() => setCurrentPage(pageNumber)}
                          className={`h-9 w-9 rounded-xl border text-sm font-bold transition-all ${
                            isActivePage
                              ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-500/25"
                              : "border-slate-200 bg-white text-slate-600 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600"
                          }`}
                        >
                          {pageNumber}
                        </button>
                      );
                    })}

                    <button
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((prev) => prev + 1)}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 shadow-sm transition-all hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      Sau →
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ListPlanPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-slate-50">
          <div className="flex flex-col items-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
            <p className="text-sm font-medium text-slate-400">Đang tải...</p>
          </div>
        </div>
      }
    >
      <ListPlanContent />
    </React.Suspense>
  );
}
