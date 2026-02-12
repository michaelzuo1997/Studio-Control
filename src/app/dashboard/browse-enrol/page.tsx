import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import { BrowseAndEnrolSection } from "../classes/BrowseAndEnrolSection";

async function BrowseAndEnrolContent() {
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
  if (user) {
    const { data: enrollments } = await supabase
      .from("enrollments")
      .select("class_id")
      .eq("user_id", user.id);
    enrolledClassIds = (enrollments ?? []).map((e) => String(e.class_id));
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Browse & Enrol</h1>
          <p className="mt-1 text-zinc-600 dark:text-zinc-400">
            Choose a class type to see available sessions.
          </p>
        </div>
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/40">
          <p className="font-medium text-amber-900 dark:text-amber-200">
            No &quot;CLASSES&quot; table yet
          </p>
          <p className="mt-2 text-sm text-amber-800 dark:text-amber-300">
            Create a <code>CLASSES</code> table in Supabase with columns:{" "}
            <code>id</code>, <code>name</code>, <code>class_type</code>,{" "}
            <code>start_time</code>, <code>end_time</code>,{" "}
            <code>instructor</code>, <code>room</code>, <code>price</code>.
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Browse & Enrol</h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          Choose a class type to see available sessions, then view details and add to cart.
        </p>
      </div>
      <BrowseAndEnrolSection
        classTypes={classTypes}
        classesByType={classesByType}
        enrolledClassIds={enrolledClassIds}
      />
    </div>
  );
}

export default function BrowseEnrolPage() {
  return (
    <Suspense fallback={<div>Loading…</div>}>
      <BrowseAndEnrolContent />
    </Suspense>
  );
}
