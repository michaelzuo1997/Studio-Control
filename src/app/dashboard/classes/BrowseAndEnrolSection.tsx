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

type BrowseAndEnrolSectionProps = {
  classTypes: string[];
  classesByType: Record<string, ClassRow[]>;
  enrolledClassIds: string[];
};

export function BrowseAndEnrolSection({
  classTypes,
  classesByType,
  enrolledClassIds,
}: BrowseAndEnrolSectionProps) {
  const [selectedType, setSelectedType] = useState<string | null>(null);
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

  const classesForType = selectedType ? classesByType[selectedType] ?? [] : [];

  return (
    <>
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold">Browse & Enrol</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Choose a class type to see available sessions.
          </p>
        </div>

        {/* Class type blocks */}
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {classTypes.length === 0 ? (
            <div className="col-span-full rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-zinc-600 dark:text-zinc-400">
                No class types available yet.
              </p>
            </div>
          ) : (
            classTypes.map((type) => {
              const count = classesByType[type]?.length ?? 0;
              const isSelected = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType((prev) => (prev === type ? null : type))}
                  className={`rounded-xl border p-6 text-left transition ${
                    isSelected
                      ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                      : "border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                  }`}
                >
                  <p className="font-semibold">{type}</p>
                  <p className={`mt-1 text-sm ${isSelected ? "text-zinc-200 dark:text-zinc-600" : "text-zinc-500 dark:text-zinc-400"}`}>
                    {count} class{count !== 1 ? "es" : ""} available
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Classes for selected type */}
        {selectedType && (
          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold">{selectedType} classes</h3>
              <button
                type="button"
                onClick={() => setSelectedType(null)}
                className="text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              >
                Clear selection
              </button>
            </div>
            {classesForType.length === 0 ? (
              <p className="text-zinc-600 dark:text-zinc-400">
                No upcoming classes for this type.
              </p>
            ) : (
              <ul className="space-y-4">
                {classesForType.map((c) => {
                  const start = new Date(c.start_time);
                  const end = new Date(c.end_time);
                  const isEnrolled = enrolledSet.has(String(c.id));
                  return (
                    <li
                      key={String(c.id)}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-zinc-100 p-4 dark:border-zinc-800"
                    >
                      <div>
                        <p className="font-medium">{c.name}</p>
                        {c.instructor && (
                          <p className="text-sm text-zinc-500">
                            Instructor: {c.instructor}
                          </p>
                        )}
                      </div>
                      <div className="text-right text-sm">
                        {c.room && (
                          <p className="text-zinc-600 dark:text-zinc-400">
                            📍 {c.room}
                          </p>
                        )}
                        <p className="font-medium">
                          {start.toLocaleDateString(undefined, {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                        <p className="text-zinc-500">
                          {start.toLocaleTimeString(undefined, {
                            hour: "numeric",
                            minute: "2-digit",
                          })}{" "}
                          –{" "}
                          {end.toLocaleTimeString(undefined, {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </p>
                        <p className="mt-1 font-semibold">
                          ${Number(c.price ?? c.cost ?? 0).toFixed(2)}
                        </p>
                        <button
                          type="button"
                          onClick={() => setSelectedClass(c)}
                          className="mt-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                        >
                          {isEnrolled ? "View details" : "View & add to cart"}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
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
