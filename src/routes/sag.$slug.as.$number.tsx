import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { sagHead } from "@/components/sag-shell";

const Inner = lazy(() => import("@/components/sag-desk").then((m) => ({ default: m.SagAsRoute })));

export const Route = createFileRoute("/sag/$slug/as/$number")({
  head: ({ params }) => sagHead(`AS ${params.number} · Byggeledelse · Tveco`, "Aftaleseddel fra Tveco."),
  component: () => (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  ),
});
