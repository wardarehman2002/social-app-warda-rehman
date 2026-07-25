import { useState } from 'react';
import openai from '../lib/openai';

/** Standard call shape required by the assignment: gpt-4o-mini, max_tokens 300. */
async function chat(messages, { json = false } = {}) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    max_tokens: 300,
    ...(json ? { response_format: { type: 'json_object' } } : {}),
    messages,
  });
  return response.choices[0].message.content;
}

export function useAI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 3A — AI Post Assistant
  async function generatePostContent(prompt) {
    setLoading(true);
    setError('');
    try {
      const text = await chat(
        [
          {
            role: 'system',
            content:
              'You are a social media writing assistant. The user will give you a brief idea for their post. Generate an engaging social media post. Return JSON: { "description": "..." }. Keep under 280 characters. Be natural and warm. No hashtags unless requested.',
          },
          { role: 'user', content: prompt },
        ],
        { json: true }
      );
      return JSON.parse(text).description;
    } catch {
      setError('Could not generate content right now — please try again.');
      return null;
    } finally {
      setLoading(false);
    }
  }

  // 3B — AI Comment Suggest
  async function suggestComment(postDescription) {
    setLoading(true);
    setError('');
    try {
      const text = await chat([
        {
          role: 'system',
          content: `You are helping a user write a comment on a social media post. The post is: ${postDescription}. Write a short genuine comment (1-2 sentences). Be conversational. Do not use hashtags. Do not be generic like "Great post".`,
        },
        { role: 'user', content: 'Suggest a comment for this post.' },
      ]);
      return text.trim();
    } catch {
      setError('Could not suggest a comment right now.');
      return null;
    } finally {
      setLoading(false);
    }
  }

  // 3C — AI Profile Optimise
  async function optimizeBio({ bio, name, location }) {
    setLoading(true);
    setError('');
    try {
      const text = await chat([
        {
          role: 'system',
          content: `You are a professional profile writer. Current bio: ${bio || '(empty)'}. Name: ${name}. Location: ${location || 'unknown'}. Write an improved bio that is professional, warm and engaging. Keep it under 150 characters. Return only the bio text.`,
        },
        { role: 'user', content: 'Improve this bio.' },
      ]);
      return text.trim();
    } catch {
      setError('Could not optimise the bio right now.');
      return null;
    } finally {
      setLoading(false);
    }
  }

  // 3D Mode 1 — reply suggestion chips. Fails silently per the spec: no chips, no error shown.
  async function suggestReplies({ userName, friendName, recentMessages }) {
    try {
      const text = await chat(
        [
          {
            role: 'system',
            content: `You are ${userName}'s messaging assistant. You are helping ${userName} reply to ${friendName}. Recent conversation: ${recentMessages}. Generate 3 short natural reply options. Return JSON: { "suggestions": ["reply1", "reply2", "reply3"] }. Each suggestion under 100 characters. Match the conversational tone.`,
          },
          { role: 'user', content: 'Suggest replies.' },
        ],
        { json: true }
      );
      return JSON.parse(text).suggestions || [];
    } catch {
      return [];
    }
  }

  // 3D Mode 2 — full auto-reply on the user's behalf.
  async function generateAutoReply({ userName, friendName, recentMessages }) {
    try {
      const text = await chat([
        {
          role: 'system',
          content: `You are replying to ${friendName} on behalf of ${userName}. Recent conversation: ${recentMessages}. Reply naturally as ${userName} would. Keep it short (1-3 sentences max). Do not reveal you are an AI unless directly asked.`,
        },
        { role: 'user', content: 'Reply.' },
      ]);
      return text.trim();
    } catch {
      return null; // caller shows the "AI reply failed" toast
    }
  }

  return { loading, error, generatePostContent, suggestComment, optimizeBio, suggestReplies, generateAutoReply };
}
