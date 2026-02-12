"use client";

import { ClassDetailModal } from "@/components/ClassDetailModal";
import type { CartClass } from "@/context/CartContext";
import { useState } from "react";

type ClassRow = {
  id: string;
  name: string;
  class_type?: string;
  start_time: string;
  end_time: string;
  instructor?: string;
  room?: string;
  price?: number;
  cost?: number;
};

type ClassesCalendarProps = {
  classes: ClassRow[];
  enrolledClassIds: string[];
};

function getDaysInMonth(year: number, month: number) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startPad = first.getDay();
  const days = last.getDate();
  const totalCells = Math.ceil((startPad + days) / 7) * 7;
  return { startPad, days, totalCells };
}

export function ClassesCalendar({
  classes,
  enrolledClassIds,
}: ClassesCalendarProps) {
  const [viewDate, setViewDate] = useState(() => new Date());
  const [selectedClass, setSelectedClass] = useState<ClassRow | null>(null);
  const enrolledSet = new Set(enrolledClassIds);

  const toCartClass = (c: ClassRow): CartClass => ({
    id: String(c.id),
    name: String(c.name),
    class_type: c.class_type ? String(c.class_type) : undefined,
    start_time: c.start_time,
    end_time: c.end_time,
    instructor: c.instructor ? String(c.instructor) : undefined,
    room: c.room ? String(c.room) : undefined,
    price: Number(c.price ?? c.cost ?? 0),
  });

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const { startPad, days, totalCells } = getDaysInMonth(year, month);

  const classesByDate = new Map<string, ClassRow[]>();
  for (const c of classes) {
    if (!c.start_time) continue;
    const d = new Date(c.start_time);
    if (d.getFullYear() !== year || d.getMonth() !== month) continue;
    const key = `${year}-${month}-${d.getDate()}`;
    if (!classesByDate.has(key)) classesByDate.set(key, []);
    classesByDate.get(key)!.push(c);
  }

  const monthLabel = viewDate.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  const prevMonth = () =>
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1));
  const nextMonth = () =>
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1));

  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{monthLabel}</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={prevMonth}
              className="rounded-lg border border-zinc-300 px-3 py-1 text-sm hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-800"
            >
              ←
            </button>
            <button
              type="button"
              onClick={nextMonth}
              className="rounded-lg border border-zinc-300 px-3 py-1 text-sm hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-800"
            >
              →
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <div className="grid grid-cols-7 border-b border-zinc-200 dark:border-zinc-800">
            {weekdays.map((w) => (
              <div
                key={w}
                className="border-r border-zinc-200 p-2 text-center text-xs font-medium text-zinc-500 last:border-r-0 dark:border-zinc-800 dark:text-zinc-400"
              >
                {w}
              </div>
            ))}
          </div>
          <div
            className="grid grid-cols-7"
            style={{ gridTemplateRows: `repeat(${totalCells / 7}, 1fr)` }}
          >
            {Array.from({ length: totalCells }).map((_, i) => {
              const dayOffset = i - startPad + 1;
              const day =
                dayOffset > 0 && dayOffset <= days ? dayOffset : null;
              const key =
                day !== null ? `${year}-${month}-${day}` : null;
              const dayClasses = key ? classesByDate.get(key) ?? [] : [];

              return (
                <div
                  key={i}
                  className={`min-h-[80px] border-b border-r border-zinc-200 p-2 last:border-r-0 dark:border-zinc-800 ${
                    day ? "bg-white dark:bg-zinc-900" : "bg-zinc-50 dark:bg-zinc-950"
                  }`}
                >
                  {day !== null && (
                    <>
                      <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        {day}
                      </span>
                      <div className="mt-1 space-y-1">
                        {dayClasses.map((c) => (
                          <button
                            key={String(c.id)}
                            type="button"
                            onClick={() => setSelectedClass(c)}
                            title={`${c.name}${c.start_time && c.end_time ? ` (${new Date(c.start_time).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })} - ${new Date(c.end_time).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })})` : ""}`}
                            className={`block w-full truncate rounded px-2 py-1 text-left text-xs transition hover:opacity-90 ${
                              enrolledSet.has(String(c.id))
                                ? "bg-emerald-200 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-100"
                                : "bg-zinc-200 text-zinc-800 dark:bg-zinc-700 dark:text-zinc-200"
                            }`}
                          >
                            {String(c.name)}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {selectedClass && (
        <ClassDetailModal
          classData={toCartClass(selectedClass)}
          enrolledIds={enrolledSet}
          onClose={() => setSelectedClass(null)}
        />
      )}
    </>
  );
}
