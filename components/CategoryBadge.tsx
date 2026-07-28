import type { FailureCategory } from "@/lib/types";

type Category = FailureCategory | "mixed" | "clean";

interface CategoryBadgeProps {
  category: Category;
  size?: "sm" | "md";
}

const CONFIG: Record<Category, { label: string; classes: string; dot: string }> = {
  developer_error:    { label: "Developer Error",      classes: "bg-red-50    text-red-700    border-red-200",    dot: "bg-red-500"    },
  infrastructure:     { label: "Infrastructure",       classes: "bg-orange-50 text-orange-700 border-orange-200", dot: "bg-orange-500" },
  upstream_dependency:{ label: "Upstream Dependency",  classes: "bg-amber-50  text-amber-700  border-amber-200",  dot: "bg-amber-500"  },
  flaky_test:         { label: "Flaky Test",           classes: "bg-purple-50 text-purple-700 border-purple-200", dot: "bg-purple-500" },
  configuration:      { label: "Configuration",        classes: "bg-blue-50   text-blue-700   border-blue-200",   dot: "bg-blue-500"   },
  mixed:              { label: "Mixed",                classes: "bg-slate-100 text-slate-600  border-slate-200",  dot: "bg-slate-400"  },
  clean:              { label: "Passing",              classes: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
};

export default function CategoryBadge({ category, size = "md" }: CategoryBadgeProps) {
  const { label, classes, dot } = CONFIG[category] ?? CONFIG.mixed;

  return (
    <span className={`inline-flex items-center gap-1.5 border rounded-full font-medium ${classes} ${
      size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-[12px]"
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dot}`} />
      {label}
    </span>
  );
}
