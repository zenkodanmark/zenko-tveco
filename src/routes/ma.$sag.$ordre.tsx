import { Outlet, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { isValidMaNr, publicHead } from "@/lib/route-guards";

const MaMissing = lazy(() => import("@/components/ma-desk").then((m) => ({ default: m.MaMissing })));

export const Route = createFileRoute("/ma/$sag/$ordre")({
  head: ({ params }) => publicHead(`MA ${params.ordre} · Tveco`, "Materialebestilling fra Tveco.", "#f5f8fc"),
  component: function MaOrdreLayout() {
    const { ordre } = Route.useParams();
    if (!isValidMaNr(ordre)) {
      return (
        <Suspense fallback={null}>
          <MaMissing />
        </Suspense>
      );
    }
    return <Outlet />;
  },
});
