export function EmptyState() {
  return (
    <div className="card flex flex-col items-center gap-2 px-8 py-10 text-center">
      <p className="font-display text-lg font-semibold text-text">No study sessions yet 🌸</p>
      <p className="max-w-sm text-sm text-text-secondary">
        Start your first session and your progress will appear here.
      </p>
    </div>
  );
}
