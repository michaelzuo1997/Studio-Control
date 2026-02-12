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

type ClassesViewProps = {
  classes: ClassRow[];
  enrolledClassIds: string[];
  onClassClick?: (c: ClassRow) => void;
};

export function ClassesView({
  classes,
  enrolledClassIds,
}: ClassesViewProps) {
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

  return (
    <>
      <div className="space-y-4">
        {classes.map((c) => {
          const isEnrolled = enrolledSet.has(String(c.id));
          const startTime = c.start_time ? new Date(c.start_time) : null;
          const endTime = c.end_time ? new Date(c.end_time) : null;
          return (
            <button
              key={String(c.id)}
              type="button"
              onClick={() => setSelectedClass(c)}
              className="flex w-full flex-wrap items-start justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-6 text-left shadow-sm transition hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
            >
              <div>
                <h3 className="font-semibold">{String(c.name)}</h3>
                <p className="mt-1 text-sm text-zinc-500">
                  {c.class_type ? `${c.class_type}` : ""}
                  {c.class_type && c.instructor ? " • " : ""}
                  {c.instructor ? `with ${c.instructor}` : ""}
                </p>
              </div>
              <div className="text-right text-sm">
                <p className="font-medium">
                  {startTime
                    ? startTime.toLocaleDateString(undefined, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : ""}
                </p>
                <p className="text-zinc-500">
                  {startTime
                    ? startTime.toLocaleTimeString(undefined, {
                        hour: "numeric",
                        minute: "2-digit",
                      })
                    : ""}
                  {startTime && endTime ? " – " : ""}
                  {endTime
                    ? endTime.toLocaleTimeString(undefined, {
                        hour: "numeric",
                        minute: "2-digit",
                      })
                    : ""}
                </p>
                {c.room && (
                  <p className="text-zinc-500">Room: {String(c.room)}</p>
                )}
                <p className="mt-1 font-semibold text-zinc-900 dark:text-zinc-100">
                  ${Number(c.price ?? c.cost ?? 0).toFixed(2)}
                </p>
                {isEnrolled && (
                  <span className="mt-1 inline-block rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
                    Enrolled
                  </span>
                )}
              </div>
            </button>
          );
        })}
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
