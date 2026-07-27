import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/utils";
import type { FailureCategory } from "@/lib/types";

type Category = FailureCategory | "mixed" | "clean";

interface CategoryBadgeProps {
  category: Category;
  size?: "sm" | "md";
}

export default function CategoryBadge({ category, size = "md" }: CategoryBadgeProps) {
  const colorClass = CATEGORY_COLORS[category];
  const label = CATEGORY_LABELS[category];

  return (
    <span
      className={`inline-flex items-center border rounded-full font-medium ${colorClass} ${
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-0.5 text-xs"
      }`}
    >
      {label}
    </span>
  );
}
