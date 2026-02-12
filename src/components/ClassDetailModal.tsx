"use client";

import { useCart } from "@/context/CartContext";
import type { CartClass } from "@/context/CartContext";

type ClassDetailModalProps = {
  classData: CartClass | null;
  enrolledIds: Set<string>;
  onClose: () => void;
};

export function ClassDetailModal({
  classData,
  enrolledIds,
  onClose,
}: ClassDetailModalProps) {
  const { addItem, items } = useCart();

  if (!classData) return null;

  const isEnrolled = enrolledIds.has(classData.id);
  const inCart = items.some((i) => i.id === classData.id);
  const price = classData.price ?? 0;
  const startTime = classData.start_time ? new Date(classData.start_time) : null;
  const endTime = classData.end_time ? new Date(classData.end_time) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <h2 className="text-xl font-semibold">{classData.name}</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm">
          {classData.class_type && (
            <p>
              <span className="font-medium text-zinc-500">Type:</span>{" "}
              {classData.class_type}
            </p>
          )}
          {classData.instructor && (
            <p>
              <span className="font-medium text-zinc-500">Instructor:</span>{" "}
              {classData.instructor}
            </p>
          )}
          {startTime && (
            <p>
              <span className="font-medium text-zinc-500">Start:</span>{" "}
              {startTime.toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}{" "}
              at{" "}
              {startTime.toLocaleTimeString(undefined, {
                hour: "numeric",
                minute: "2-digit",
              })}
            </p>
          )}
          {endTime && (
            <p>
              <span className="font-medium text-zinc-500">End:</span>{" "}
              {endTime.toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}{" "}
              at{" "}
              {endTime.toLocaleTimeString(undefined, {
                hour: "numeric",
                minute: "2-digit",
              })}
            </p>
          )}
          {classData.room && (
            <p>
              <span className="font-medium text-zinc-500">Location:</span>{" "}
              {classData.room}
            </p>
          )}
          <p>
            <span className="font-medium text-zinc-500">Price:</span>{" "}
            <span className="font-semibold">${price.toFixed(2)}</span>
          </p>
        </div>

        <div className="mt-6 flex gap-3">
          {isEnrolled ? (
            <span className="rounded-lg bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
              ✓ Enrolled
            </span>
          ) : inCart ? (
            <span className="rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-100">
              In cart
            </span>
          ) : (
            <button
              onClick={() => {
                addItem(classData);
                onClose();
              }}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Add to cart
            </button>
          )}
          <button
            onClick={onClose}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium transition hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
