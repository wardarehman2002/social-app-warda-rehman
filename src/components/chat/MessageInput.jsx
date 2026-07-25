import { useRef } from 'react';
import { fileToBase64 } from '../../utils/helpers';

export default function MessageInput({ value, onChange, onSend, onFileSelect, hasFile }) {
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  function handleChange(e) {
    onChange(e.target.value);
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${Math.min(el.scrollHeight, 96)}px`; // cap ~4 lines
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await fileToBase64(file);
    const type = file.type.startsWith('video') ? 'video' : 'image';
    onFileSelect({ type, data: base64 });
    e.target.value = '';
  }

  const canSend = value.trim().length > 0 || hasFile;

  return (
    <div className="flex items-end gap-2 border-t border-gray-100 p-3 dark:border-gray-800">
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-primary-600 dark:hover:bg-gray-800"
        aria-label="Attach file"
      >
        📎
      </button>
      <input ref={fileInputRef} type="file" accept="image/*,video/*" onChange={handleFileChange} className="hidden" />

      <textarea
        ref={textareaRef}
        rows={1}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Type a message..."
        className="max-h-24 flex-1 resize-none rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
      />

      <button
        type="button"
        onClick={onSend}
        disabled={!canSend}
        className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-soft hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Send
      </button>
    </div>
  );
}
