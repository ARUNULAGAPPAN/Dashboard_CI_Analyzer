import { confidenceLabel } from "@/lib/utils";

interface ConfidenceMeterProps {
  confidence: number;
  showLabel?: boolean;
  className?: string;
}

export default function ConfidenceMeter({ confidence, showLabel = true, className = "" }: ConfidenceMeterProps) {
  const { label, color } = confidenceLabel(confidence);
  const pct = Math.round(confidence * 100);

  // Bar colour based on confidence
  const barColor =
    confidence >= 0.9
      ? "bg-green-500"
      : confidence >= 0.75
      ? "bg-yellow-400"
      : confidence >= 0.5
      ? "bg-orange-400"
      : "bg-red-400";

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-xs font-medium tabular-nums ${color}`}>{pct}%</span>
      {showLabel && <span className="text-xs text-slate-400">{label}</span>}
    </div>
  );
}
