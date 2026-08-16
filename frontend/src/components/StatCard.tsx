interface StatCardProps {
  label: string;
  value: string;
}

export function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="card flex flex-1 flex-col gap-1 px-5 py-4 text-left">
      <span className="text-sm text-text-secondary">{label}</span>
      <span className="font-display text-2xl font-semibold tabular-nums text-text">
        {value}
      </span>
    </div>
  );
}
