"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TIME_BRANCHES, type BirthInput } from "@/lib/iztro-service";
import { isChild } from "@/lib/tre-em";
import { loadJournal } from "@/lib/local-store";
import type { StoryFacts } from "@/lib/story-facts";
import { chartNavInfo, viDate } from "./detail/DetailBar";
import { AppNav } from "./nav/AppNav";
import type { FeatureKey } from "./nav/features";
import { Volumes } from "./story/Volumes";

interface Props {
  chartId: string;
  input: BirthInput;
  isOwner: boolean;
  facts: StoryFacts;
  /** 12 Đại hạn theo thứ tự tuổi; `year` để mở đúng Đại hạn ở trang Vận hạn. */
  decades: { palace: string; from: number; to: number; year: number; now: boolean }[];
}

/** Tổng quan của một hồ sơ (ADR 0013, 0015): kệ năm tập, dòng Đại hạn và nhật ký. */
export function ProfileScreen({ chartId, input, isOwner, facts, decades }: Props) {
  const base = `/dashboard/chart/${chartId}`;
  const [volume, setVolume] = useState<FeatureKey>("tuvi");
  const [notes, setNotes] = useState<{ count: number; last?: string } | null>(null);
  useEffect(() => {
    if (!isOwner) return;
    try {
      const all = loadJournal(chartId);
      setNotes({ count: all.length, last: all[0]?.createdAt });
    } catch { /* trang Nhật ký sẽ báo lỗi đầy đủ */ }
  }, [chartId, isOwner]);

  const birth = [
    input.gender === "female" ? "Nữ" : "Nam",
    `${viDate(input.date)} ${input.calendar === "lunar" ? "âm lịch" : "dương lịch"}`,
    `giờ ${TIME_BRANCHES[input.timeIndex].label}`,
    input.birthPlace,
  ].filter(Boolean).join(", ");
  const now = decades.find((d) => d.now);

  return (
    <>
      <AppNav chart={chartNavInfo(chartId, input)} active="home" isOwner={isOwner} input={input} />
      <main className="pg">
        <header className="pg-head pg-head-row story-head">
          <div>
            <h1 className="pg-wrap">{input.name}</h1>
            <p>{birth}</p>
          </div>
          {isOwner && <Link href={`${base}/thong-tin`} className="btn btn-ghost">Sửa hồ sơ</Link>}
        </header>

        <Volumes facts={facts} open={volume} onOpen={setVolume} actions={{
          tuvi: <><Link href={base}>Xem lá số</Link><Link href={`${base}/overview?periodKind=natal`}>Đọc luận giải</Link></>,
          hoangdao: <Link href={`${base}/hoang-dao`}>Xem bản đồ sao</Link>,
          thanso: <Link href={`${base}/than-so`}>Đọc các con số</Link>,
          canxuong: <Link href={`${base}/can-xuong`}>{isChild(input) ? "Xem cân lượng" : "Đọc bài ca"}</Link>,
          caoly: <Link href={`${base}/cao-ly`}>Ghép tuổi hai người</Link>,
        }} />

        <section className="story-line">
          <header>
            <h2>{now ? `Đang ở Đại hạn ${now.from} đến ${now.to} tuổi, cung ${now.palace}` : "Mười năm một Đại hạn"}</h2>
            <Link href={`${base}/van-han`} className="btn btn-ghost">Mở Vận hạn</Link>
          </header>
          <ol>
            {decades.map((d) => (
              <li key={d.from}>
                <Link href={`${base}/van-han?periodKind=decadal&refYear=${d.year}#van-han`} aria-current={d.now ? "true" : undefined}>
                  <b>{d.from}</b><span>{d.palace}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        {isOwner && (
          <section className="story-notes">
            <div>
              <h2>Nhật ký</h2>
              <p>
                {notes?.count ? `${notes.count} ghi chép, gần nhất ngày ${new Date(notes.last!).toLocaleDateString("vi-VN")}.` : "Ghi lại điều bạn quan sát được ở mình. Nhật ký chỉ nằm trên thiết bị này."}
              </p>
            </div>
            <Link href={`${base}/nhat-ky`} className="btn btn-accent">{notes?.count ? "Mở nhật ký" : "Ghi điều đầu tiên"}</Link>
          </section>
        )}
      </main>
    </>
  );
}
