import { BottomNav } from "@/components/bottom-nav";
import { DetailSheet } from "@/components/detail-sheet";

export default function JourneyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-dvh flex-col bg-background">
      <div className="min-h-0 flex-1 overflow-y-auto pb-28">{children}</div>
      <BottomNav />
      <DetailSheet />
    </div>
  );
}
