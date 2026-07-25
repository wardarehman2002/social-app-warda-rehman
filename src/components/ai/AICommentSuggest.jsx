import { useAI } from '../../hooks/useAI';

export default function AICommentSuggest({ postDescription, onSuggestion }) {
  const { loading, suggestComment } = useAI();

  async function handleClick() {
    const suggestion = await suggestComment(postDescription);
    if (suggestion) onSuggestion(suggestion);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="chip disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? 'Thinking...' : '✨ Suggest Comment'}
    </button>
  );
}
