import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { publicHead } from "@/lib/route-guards";

const Inner = lazy(() => import("@/components/ma-desk").then((m) => ({ default: m.MaModtagetRoute })));

export const Route = createFileRoute("/ma/$sag/$ordre/modtaget")({
  head: ({ params }) => publicHead(`Modtagekontrol MA-${params.ordre} · Tveco`, "Modtagekontrol fra Tveco.", "#f5f8fc"),
  component: () => (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  ),
});
