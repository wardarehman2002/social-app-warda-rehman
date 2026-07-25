import { useState } from 'react';
import { useAI } from '../../hooks/useAI';
import Button from '../ui/Button';

export default function AIPostAssistant({ onUseContent }) {
  const { loading, error, generatePostContent } = useAI();
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');

  async function handleGenerate() {
    if (!prompt.trim()) return;
    const text = await generatePostContent(prompt.trim());
    if (text) setResult(text);
  }

  return (
    <div className="rounded-2xl border border-primary-100 bg-primary-50/50 dark:border-gray-700 dark:bg-gray-800/60">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold text-primary-700 dark:text-primary-300"
      >
        <span>✨ AI Writing Assistant</span>
        <span className={`transition-transform ${open ? 'rotate-180' : ''}`}>⌄</span>
      </button>

      {open && (
        <div className="space-y-3 px-4 pb-4">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. I just completed a React project"
            rows={2}
            className="w-full resize-none rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
          />
          <Button type="button" size="sm" isLoading={loading} onClick={handleGenerate}>
            Generate Post Content
          </Button>

          {error && <p className="text-xs text-red-500">{error}</p>}

          {result && (
            <div className="rounded-xl border border-gray-100 bg-white p-3 dark:border-gray-700 dark:bg-gray-900">
              <p className="mb-2 text-sm text-gray-700 dark:text-gray-200">{result}</p>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => {
                  onUseContent(result);
                  setResult('');
                }}
              >
                Use This Content
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
