import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { publicHead } from "@/lib/route-guards";

const Inner = lazy(() => import("@/components/ma-desk").then((m) => ({ default: m.MaLinjeRoute })));

export const Route = createFileRoute("/ma/$sag/$ordre/$linje")({
  head: ({ params }) => publicHead(`MA-${params.ordre} linje ${params.linje} · Tveco`, "Materialebestilling fra Tveco.", "#f5f8fc"),
  component: () => (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  ),
});
