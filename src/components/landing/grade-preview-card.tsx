import { TrendingUp } from "lucide-react";
import { Badge } from "~/components/ui/badge";

export function GradePreviewCard() {
  return (
    <div className="w-full max-w-sm rounded-2xl border-2 border-foreground/10 bg-card p-6 text-card-foreground shadow-[8px_8px_0_0_var(--success)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            AP Biology
          </p>
          <p className="font-display font-bold tracking-tight">
            Current grade: <span className="tabular-nums">87%</span>
          </p>
        </div>
        <Badge variant="warning" className="font-display font-bold">
          Target: 90%
        </Badge>
      </div>

      <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full w-[87%] rounded-full bg-primary" />
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl border-2 border-success/30 bg-success/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="size-4 text-success" />
          <span className="text-sm font-medium">You need on the final</span>
        </div>
        <span className="font-display text-lg font-extrabold tabular-nums">
          96%
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between border-t-2 border-foreground/10 pt-3 text-sm">
        <span className="text-muted-foreground">Remaining: Final Exam</span>
        <span className="font-medium">Weight 20%</span>
      </div>
    </div>
  );
}
