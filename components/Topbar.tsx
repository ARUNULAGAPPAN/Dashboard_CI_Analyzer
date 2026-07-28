"use client";

interface TopbarProps {
  title: string;
  subtitle?: string;
}

export default function Topbar({ title, subtitle }: TopbarProps) {
  return (
    <header
      className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-6 flex items-center"
      style={{ height: "60px" }}
    >
      <div>
        <h1 className="text-[15px] font-semibold text-slate-900 tracking-tight leading-none">
          {title}
        </h1>
        {subtitle && (
          <p className="text-[12px] text-slate-400 mt-0.5 font-normal">{subtitle}</p>
        )}
      </div>
    </header>
  );
}
