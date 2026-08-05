import { BottomNav } from "@/components/bottom-nav";
import { DetailSheet } from "@/components/detail-sheet";
import { RouteSync } from "@/components/route-sync";

export default function JourneyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-dvh flex-col bg-background">
      <div className="min-h-0 flex-1 overflow-y-auto pb-28">{children}</div>
      <BottomNav />
      <DetailSheet />
      {/* Fetches directions once for every view, rather than per page. */}
      <RouteSync />
    </div>
  );
}
