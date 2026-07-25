import { useState } from 'react';
import { useAI } from '../../hooks/useAI';
import Button from '../ui/Button';

export default function AIProfileOptimize({ name, bio, location, onUseSuggestion }) {
  const { loading, error, optimizeBio } = useAI();
  const [suggestion, setSuggestion] = useState('');

  async function handleClick() {
    const result = await optimizeBio({ name, bio, location });
    if (result) setSuggestion(result);
  }

  return (
    <div className="space-y-2">
      <Button type="button" size="sm" variant="secondary" isLoading={loading} onClick={handleClick}>
        ✨ Optimise with AI
      </Button>

      {error && <p className="text-xs text-red-500">{error}</p>}

      {suggestion && (
        <div className="rounded-xl border border-primary-100 bg-primary-50/60 p-3 dark:border-gray-700 dark:bg-gray-800">
          <p className="mb-2 text-sm text-gray-700 dark:text-gray-200">
            <span className="font-medium text-primary-700 dark:text-primary-300">Suggested bio: </span>
            {suggestion}
          </p>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              onUseSuggestion(suggestion);
              setSuggestion('');
            }}
          >
            Use Suggestion
          </Button>
        </div>
      )}
    </div>
  );
}
