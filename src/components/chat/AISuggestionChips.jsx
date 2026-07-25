export default function AISuggestionChips({ suggestions, onSelect }) {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="ml-10 flex flex-wrap gap-2">
      {suggestions.map((s, i) => (
        <button key={i} type="button" onClick={() => onSelect(s)} className="chip">
          {s}
        </button>
      ))}
    </div>
  );
}
