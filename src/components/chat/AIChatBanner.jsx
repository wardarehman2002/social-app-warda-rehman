export default function AIChatBanner({ onDisable }) {
  return (
    <button
      type="button"
      onClick={onDisable}
      className="flex w-full items-center justify-center gap-2 bg-primary-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-primary-700"
    >
      ✨ AI is responding on your behalf — tap to disable
    </button>
  );
}
