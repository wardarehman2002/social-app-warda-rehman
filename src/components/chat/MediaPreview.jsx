export default function MediaPreview({ file, onRemove }) {
  if (!file) return null;

  return (
    <div className="relative mb-2 inline-block">
      {file.type === 'image' ? (
        <img src={file.data} alt="preview" className="max-h-28 rounded-xl border border-gray-200 dark:border-gray-700" />
      ) : (
        <video src={file.data} className="max-h-28 rounded-xl border border-gray-200 dark:border-gray-700" />
      )}
      <button
        type="button"
        onClick={onRemove}
        className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-gray-800 text-xs text-white shadow"
      >
        ✕
      </button>
    </div>
  );
}
