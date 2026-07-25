export default function RequestBadge({ count }) {
  if (!count) return null;
  return (
    <span className="flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-accent-500 px-1 text-[10px] font-bold text-white">
      {count}
    </span>
  );
}
