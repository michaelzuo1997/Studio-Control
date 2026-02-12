import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import { ClassesCalendar } from "./ClassesCalendar";
import { ClassesView } from "./ClassesView";

async function UpcomingClassesContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: classes, error } = await supabase
    .from("CLASSES")
    .select("id, name, class_type, start_time, end_time, instructor, room, price, cost")
    .gte("start_time", new Date().toISOString())
    .order("start_time", { ascending: true })
    .limit(50);

  let enrolledClassIds: string[] = [];
  let enrolledClasses: Array<{
    id: string;
    name: string;
    class_type?: string;
    start_time: string;
    end_time: string;
  }> = [];
  if (user) {
    const { data: enrollments } = await supabase
      .from("enrollments")
      .select("class_id")
      .eq("user_id", user.id);
    enrolledClassIds = (enrollments ?? []).map((e) => String(e.class_id));

    if (enrolledClassIds.length > 0) {
      const { data: enrolled } = await supabase
        .from("CLASSES")
        .select("id, name, class_type, start_time, end_time")
        .in("id", enrolledClassIds)
        .gte("start_time", new Date().toISOString())
        .order("start_time", { ascending: true });
      enrolledClasses = (enrolled ?? []).map((c) => ({
        id: String(c.id),
        name: String(c.name),
        class_type: c.class_type ? String(c.class_type) : undefined,
        start_time: c.start_time as string,
        end_time: c.end_time as string,
      }));
    }
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Upcoming Classes</h1>
          <p className="mt-1 text-zinc-600 dark:text-zinc-400">
            Browse and enroll in dance classes.
          </p>
        </div>
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/40">
          <p className="font-medium text-amber-900 dark:text-amber-200">
            No &quot;CLASSES&quot; table yet
          </p>
          <p className="mt-2 text-sm text-amber-800 dark:text-amber-300">
            Create a <code>CLASSES</code> table in Supabase with columns:{" "}
            <code>id</code>, <code>name</code>, <code>class_type</code>,{" "}
            <code>start_time</code>, <code>end_time</code> (timestamptz),{" "}
            <code>instructor</code>, <code>room</code>, <code>price</code>. Add
            RLS so authenticated users can read. Until then, this page shows
            empty.
          </p>
        </div>
      </div>
    );
  }

  const classRows = (classes ?? []).map((c) => ({
    id: String(c.id),
    name: String(c.name),
    class_type: c.class_type ? String(c.class_type) : undefined,
    start_time: c.start_time as string,
    end_time: c.end_time as string,
    instructor: c.instructor ? String(c.instructor) : undefined,
    room: c.room ? String(c.room) : undefined,
    price: c.price != null ? Number(c.price) : undefined,
    cost: c.cost != null ? Number(c.cost) : undefined,
  }));

  // Get distinct class types and group classes by type
  const classTypes = [
    ...new Set(
      classRows.map((c) => (c.class_type?.trim() ? c.class_type : "Other"))
    ),
  ].sort();
  const classesByType: Record<string, typeof classRows> = {};
  for (const c of classRows) {
    const type = c.class_type ?? "Other";
    if (!classesByType[type]) classesByType[type] = [];
    classesByType[type].push(c);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Upcoming Classes</h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          Your enrolled classes and the full class schedule.
        </p>
      </div>

      {/* Browse & Enrol - class types and details */}
      <BrowseAndEnrolSection
        classTypes={classTypes}
        classesByType={classesByType}
        enrolledClassIds={enrolledClassIds}
      />

      {/* Upcoming Classes - enrolled only */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">My enrolled classes</h2>
        {enrolledClasses.length === 0 ? (
          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-600 dark:text-zinc-400">
              You haven&apos;t enrolled in any classes yet.
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Browse the calendar below and add classes to your cart to enroll.
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {enrolledClasses.map((c) => {
              const start = new Date(c.start_time);
              const end = new Date(c.end_time);
              return (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div>
                    <p className="font-semibold">{c.name}</p>
                    {c.class_type && (
                      <p className="text-sm text-zinc-500">{c.class_type}</p>
                    )}
                  </div>
                  <div className="text-right text-sm">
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
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Calendar - all available classes */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Class calendar</h2>
        <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
          Click a class to view details, check price, and add to cart.
        </p>
        {!classRows.length ? (
          <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-600 dark:text-zinc-400">
              No upcoming classes at the moment.
            </p>
          </div>
        ) : (
          <>
            <ClassesCalendar
              classes={classRows}
              enrolledClassIds={enrolledClassIds}
            />
            <div className="mt-8">
              <h2 className="mb-4 text-lg font-semibold">All classes (list)</h2>
              <ClassesView
                classes={classRows}
                enrolledClassIds={enrolledClassIds}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function ClassesPage() {
  return (
    <Suspense fallback={<div>Loading classes…</div>}>
      <UpcomingClassesContent />
    </Suspense>
  );
}
