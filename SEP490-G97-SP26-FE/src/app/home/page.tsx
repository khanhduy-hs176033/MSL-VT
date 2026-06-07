"use client";

import React, { useEffect, useRef, useState } from "react";
import { Button, Carousel, DatePicker, Select, message } from "antd";
import {
  SafetyCertificateOutlined,
  ClockCircleOutlined,
  CrownOutlined,
  SearchOutlined,
  CaretDownOutlined,
  LeftOutlined,
  RightOutlined,
} from "@ant-design/icons";
import { getStations, Station } from "@/services/station.service";
import { newsService } from "@/services/newsService";
import { useRouter } from "next/navigation";
import { Dayjs } from "dayjs";
import { NewsItem } from "@/model/news";

export default function HomePage() {
  const router = useRouter();
  const [messageApi, contextHolder] = message.useMessage();

  const [stations, setStations] = useState<Station[]>([]);
  const [departureId, setDepartureId] = useState<number | undefined>(undefined);
  const [destinationId, setDestinationId] = useState<number | undefined>(
    undefined,
  );
  const [travelDate, setTravelDate] = useState<string | null>(null);
  const [newsList, setNewsList] = useState<NewsItem[]>([]);

  const carouselRef = useRef<React.ElementRef<typeof Carousel>>(null);

  useEffect(() => {
    const loadStations = async (): Promise<void> => {
      try {
        const data = await getStations();
        setStations(data.stations || []);
      } catch {
        messageApi.error("Không thể tải danh sách điểm dừng");
      }
    };

    const loadNews = async (): Promise<void> => {
      try {
        const data = await newsService.getActiveNews();
        setNewsList(Array.isArray(data) ? data.slice(0, 8) : []);
      } catch {
        messageApi.error("Không thể tải tin tức mới");
      }
    };

    loadStations();
    loadNews();
  }, [messageApi]);

  const stationOptions = stations.map((s) => {
    const stationData = s as Station & { cityName?: string };
    return {
      value: s.id,
      label: `${s.name}${stationData.cityName ? ` - ${stationData.cityName}` : ""}`,
    };
  });

  const handleSearchClick = (): void => {
    if (!departureId || !destinationId) {
      messageApi.warning("Vui lòng chọn đầy đủ điểm đi và điểm đến");
      return;
    }
    const query = new URLSearchParams();
    query.append("dep", departureId.toString());
    query.append("des", destinationId.toString());
    if (travelDate) {
      query.append("date", travelDate);
    }
    router.push(`/home/plan?${query.toString()}`);
  };

  const renderCustomArrow = (type: "prev" | "next") => {
    const isPrev = type === "prev";
    const onClick = isPrev
      ? () => carouselRef.current?.prev()
      : () => carouselRef.current?.next();
    const Icon = isPrev ? LeftOutlined : RightOutlined;

    return (
      <button
        type="button"
        onClick={onClick}
        className="flex h-11 w-11 flex-shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-300 hover:border-blue-500 hover:bg-blue-600 hover:text-white hover:shadow-md focus:outline-none"
        aria-label={isPrev ? "Previous news" : "Next news"}
      >
        <Icon className="text-sm" />
      </button>
    );
  };

  return (
    <>
      {contextHolder}

      <div className="flex w-full flex-col bg-slate-50">

        {/* ═══════════════════════════════════════
            HERO — ảnh nền, text trắng, card tìm kiếm sáng
        ═══════════════════════════════════════ */}
        <section className="relative w-full overflow-hidden">
          {/* Background image + overlay vừa phải */}
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2069&auto=format&fit=crop"
              alt="Luxury Limousine"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-slate-900/40 to-slate-900/75" />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900/50 via-transparent to-slate-900/20" />
          </div>

          {/* Glow orbs nhẹ */}
          <div className="pointer-events-none absolute right-1/4 top-1/3 h-[400px] w-[400px] rounded-full bg-blue-400/10 blur-[140px]" />
          <div className="pointer-events-none absolute bottom-1/3 left-1/4 h-[300px] w-[300px] rounded-full bg-sky-300/8 blur-[110px]" />

          {/* Hero content */}
          <div className="relative z-10 flex min-h-screen flex-col">

            {/* Headline */}
            <div className="flex flex-1 flex-col items-center justify-center px-6 pb-10 pt-32 text-center">

              {/* Badge */}
              <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/10 px-6 py-3 backdrop-blur-lg">
                <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]" />
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-white/85">
                  Dịch vụ Limousine cao cấp
                </span>
              </div>

              {/* Headline */}
              <h1 className="mx-auto max-w-5xl text-[52px] font-bold leading-[1.06] tracking-tight text-white md:text-[68px] lg:text-[84px]">
                Đặt vé Limousine{" "}
                <span className="bg-gradient-to-r from-sky-300 via-blue-300 to-cyan-200 bg-clip-text text-transparent">
                  nhanh chóng,
                </span>
                <br />
                sang trọng và an toàn
              </h1>

              {/* Subtitle */}
              <p className="mx-auto mt-8 max-w-2xl text-xl leading-relaxed text-white/75 md:text-[22px]">
                Trải nghiệm hành trình cao cấp với hệ thống xe hiện đại,
                đúng giờ và tiện nghi.
              </p>

              {/* Decorative */}
              <div className="mt-10 flex items-center gap-2">
                <div className="h-[2px] w-8 rounded-full bg-blue-400" />
                <div className="h-[2px] w-3 rounded-full bg-white/30" />
                <div className="h-[2px] w-3 rounded-full bg-white/15" />
              </div>
            </div>

            {/* ── SEARCH CARD — nền trắng cao cấp ── */}
            <div className="relative z-10 px-5 pb-20 md:px-12 lg:px-20">
              <div className="mx-auto max-w-5xl">
                <div className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_32px_80px_rgba(15,23,42,0.2)]">

                  {/* Card header */}
                  <div className="flex items-center gap-4 border-b border-slate-100 px-8 py-5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-md shadow-blue-500/25">
                      <SearchOutlined className="text-xl text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
                        Tìm kiếm chuyến đi
                      </p>
                      <p className="text-sm text-slate-400">
                        Chọn hành trình của bạn
                      </p>
                    </div>
                    <div className="ml-auto flex gap-2">
                      <div className="h-3 w-3 rounded-full bg-red-400/60" />
                      <div className="h-3 w-3 rounded-full bg-amber-400/60" />
                      <div className="h-3 w-3 rounded-full bg-emerald-400/60" />
                    </div>
                  </div>

                  {/* Form */}
                  <div className="px-8 py-8 md:px-10">
                    <div className="grid grid-cols-1 items-end gap-5 md:grid-cols-4">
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
                          onChange={(val: number | undefined) =>
                            setDepartureId(val)
                          }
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
                          onChange={(val: number | undefined) =>
                            setDestinationId(val)
                          }
                          optionFilterProp="label"
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500">
                          Ngày đi
                        </label>
                        <DatePicker
                          size="large"
                          className="w-full"
                          placeholder="Chọn ngày"
                          suffixIcon={<CaretDownOutlined />}
                          onChange={(date: Dayjs | null) =>
                            setTravelDate(
                              date ? date.format("YYYY-MM-DD") : null,
                            )
                          }
                        />
                      </div>

                      <Button
                        type="primary"
                        size="large"
                        className="h-12 w-full rounded-xl font-bold text-base transition-all duration-300 hover:-translate-y-0.5"
                        style={{
                          background:
                            "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)",
                          border: "none",
                          boxShadow: "0 8px 24px rgba(37,99,235,0.35)",
                        }}
                        onClick={handleSearchClick}
                        icon={<SearchOutlined />}
                      >
                        Tìm Kiếm
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════
            POPULAR ROUTES — nền sáng
        ═══════════════════════════════════════ */}
        <section className="w-full bg-white py-28">
          <div className="mx-auto max-w-[1440px] px-6 md:px-10">

            <div className="mb-4 flex items-center gap-3">
              <div className="h-1 w-6 rounded-full bg-blue-600" />
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-blue-600">
                Tuyến đường
              </span>
            </div>

            <h2 className="mb-14 text-4xl font-bold tracking-tight text-slate-900 md:text-[48px]">
              Các tuyến phổ biến
            </h2>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  title: "Hà Nội - Tuyên Quang",
                  img: "https://images.unsplash.com/photo-1623226077719-eff0d99566c6?q=80&w=1229&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
                },
                {
                  title: "Hà Giang - Hà Nội",
                  img: "https://images.unsplash.com/photo-1702118937156-d8f4d86076ac?q=80&w=1074&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
                },
                {
                  title: "Hà Nội - Hà Giang",
                  img: "https://images.unsplash.com/photo-1591815595153-ace4f4f5464c?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
                },
              ].map((route, idx) => (
                <div
                  key={route.title}
                  className="group relative h-[460px] cursor-pointer overflow-hidden rounded-[28px] shadow-lg transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl"
                >
                  <img
                    src={route.img}
                    alt={route.title}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent" />

                  <div className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/30 backdrop-blur-md">
                    <span className="text-xs font-bold text-white/75">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-7">
                    <h3 className="text-[22px] font-bold text-white">
                      {route.title}
                    </h3>
                    <div className="mt-3 flex translate-y-1 items-center gap-2 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      <span className="text-sm font-semibold text-sky-300">
                        Xem tuyến đường
                      </span>
                      <RightOutlined className="text-xs text-sky-300" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════
            NEWS — nền trắng
        ═══════════════════════════════════════ */}
        <section className="w-full bg-white py-28">
          <div className="mx-auto max-w-[1440px] px-6 md:px-10">

            <div className="mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <div className="h-1 w-6 rounded-full bg-blue-600" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-blue-600">
                    Tin tức
                  </span>
                </div>
                <h2 className="text-4xl font-bold tracking-tight text-slate-900 md:text-[48px]">
                  Tin tức mới nhất
                </h2>
              </div>

              <div className="flex gap-3">
                {renderCustomArrow("prev")}
                {renderCustomArrow("next")}
              </div>
            </div>

            {newsList.length > 0 ? (
              <div className="overflow-hidden">
                <Carousel
                  ref={carouselRef}
                  autoplay
                  arrows={false}
                  dotPosition="bottom"
                  slidesToShow={3}
                  responsive={[
                    { breakpoint: 1024, settings: { slidesToShow: 2 } },
                    { breakpoint: 768, settings: { slidesToShow: 1 } },
                  ]}
                  className="gap-4"
                >
                  {newsList.map((news: NewsItem) => (
                    <div key={news.id} className="px-3 pb-3">
                      <div
                        className="group flex h-[380px] cursor-pointer flex-col overflow-hidden rounded-[22px] border border-slate-100 bg-white shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
                        onClick={() => {
                          router.push(`/home/news/${news.id}`);
                        }}
                      >
                        <div className="relative h-52 overflow-hidden bg-slate-100">
                          <img
                            src={
                              news.imageUrl ||
                              "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070"
                            }
                            alt={news.title}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-6">
                          <div>
                            <h3 className="mb-2 line-clamp-2 text-[15px] font-bold leading-snug text-slate-800">
                              {news.title}
                            </h3>
                            <p className="line-clamp-2 text-sm leading-relaxed text-slate-500">
                              {news.content || ""}
                            </p>
                          </div>
                          <div className="mt-5 flex items-center gap-1.5 text-sm font-semibold text-blue-600">
                            <span>Xem chi tiết</span>
                            <RightOutlined className="text-[11px] transition-transform duration-300 group-hover:translate-x-1" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </Carousel>
              </div>
            ) : (
              <div className="py-16 text-center text-slate-400">
                Không có tin tức nào để hiển thị.
              </div>
            )}
          </div>
        </section>

        {/* ═══════════════════════════════════════
            SERVICE FEATURES — nền xám nhạt
        ═══════════════════════════════════════ */}
        <section className="w-full bg-slate-50 py-28">
          <div className="mx-auto max-w-[1440px] px-6 md:px-10">

            <div className="mb-4 flex items-center justify-center gap-4">
              <div className="h-px w-12 bg-gradient-to-r from-transparent to-blue-400" />
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-blue-600">
                Cam kết dịch vụ
              </span>
              <div className="h-px w-12 bg-gradient-to-l from-transparent to-blue-400" />
            </div>

            <h2 className="mb-16 text-center text-4xl font-bold text-slate-900 md:text-[48px]">
              Vì sao chọn chúng tôi?
            </h2>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  icon: <SafetyCertificateOutlined />,
                  title: "An toàn là số 1",
                  desc: "Đội ngũ lái xe kinh nghiệm và xe luôn được bảo dưỡng định kỳ.",
                  iconBg: "bg-blue-50",
                  iconText: "text-blue-600",
                  accent: "border-t-blue-500",
                },
                {
                  icon: <ClockCircleOutlined />,
                  title: "Đúng giờ 100%",
                  desc: "Cam kết khởi hành đúng giờ, đón trả khách đúng điểm.",
                  iconBg: "bg-amber-50",
                  iconText: "text-amber-600",
                  accent: "border-t-amber-500",
                },
                {
                  icon: <CrownOutlined />,
                  title: "Dịch vụ cao cấp",
                  desc: "Nội thất Limousine sang trọng, nước uống và wifi miễn phí.",
                  iconBg: "bg-purple-50",
                  iconText: "text-purple-600",
                  accent: "border-t-purple-500",
                },
              ].map((feat) => (
                <div
                  key={feat.title}
                  className={`group rounded-[24px] border border-slate-200/80 border-t-4 ${feat.accent} bg-white p-8 shadow-sm transition-all duration-400 hover:-translate-y-1 hover:shadow-xl`}
                >
                  <div
                    className={`mb-7 flex h-16 w-16 items-center justify-center rounded-2xl ${feat.iconBg} ${feat.iconText} text-3xl transition-transform duration-300 group-hover:scale-110`}
                  >
                    {feat.icon}
                  </div>
                  <h4 className="mb-3 text-xl font-bold text-slate-900">
                    {feat.title}
                  </h4>
                  <p className="text-[15px] leading-relaxed text-slate-500">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>
    </>
  );
}
