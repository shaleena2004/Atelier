export default function LoadingState({ fullPage = false, label = 'Loading ATELIER...' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center ${
        fullPage ? 'min-h-[65vh]' : 'py-16'
      }`}
    >
      <span className="font-serif text-xl tracking-[0.3em] text-obsidian animate-pulse">
        ATELIER
      </span>
      <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-taupe">{label}</p>
    </div>
  );
}
