import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Suspense } from "react";
import { ClassesCalendar } from "./classes/ClassesCalendar";

async function DashboardOverview() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: userInfoRows } = await supabase
    .from("Users Info")
    .select()
    .eq("user_id", user?.id ?? "")
    .limit(1);
  const userInfo = userInfoRows?.[0];

  const { data: classes } = await supabase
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

  const balance = (userInfo as Record<string, unknown>)?.current_balance ?? 0;
  const displayName =
    (userInfo as Record<string, unknown>)?.name ??
    (userInfo as Record<string, unknown>)?.full_name ??
    "Dancer";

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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {String(displayName)}</h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          Here&apos;s your dance studio overview.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Link
          href="/dashboard/balance"
          className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
        >
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Account Balance
          </p>
          <p className="mt-2 text-3xl font-bold">
            ${Number(balance).toFixed(2)}
          </p>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            View details & top up →
          </p>
        </Link>

        <Link
          href="/dashboard/classes"
          className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
        >
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Upcoming Classes
          </p>
          <p className="mt-2 text-3xl font-bold">
            {classes?.length ?? 0}
          </p>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Browse & enroll →
          </p>
        </Link>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold">Classes calendar</h2>
        <ClassesCalendar
          classes={classRows}
          enrolledClassIds={enrolledClassIds}
        />
      </div>
    </div>
  );
}

function FallbackOverview() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Welcome</h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          Loading your dashboard…
        </p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<FallbackOverview />}>
      <DashboardOverview />
    </Suspense>
  );
}
