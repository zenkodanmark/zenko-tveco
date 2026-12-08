import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { sagHead } from "@/components/sag-shell";

const Inner = lazy(() => import("@/components/sag-desk").then((m) => ({ default: m.SagTfRoute })));

export const Route = createFileRoute("/sag/$slug/tf/$number")({
  head: ({ params }) => sagHead(`TF ${params.number} · Byggeledelse · Tveco`, "Teknisk forespørgsel fra Tveco."),
  component: () => (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  ),
});
