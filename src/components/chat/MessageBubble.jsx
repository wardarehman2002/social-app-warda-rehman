import { useState } from 'react';
import clsx from 'clsx';
import Avatar from '../ui/Avatar';
import Modal from '../ui/Modal';
import { formatTime } from '../../utils/helpers';

export default function MessageBubble({ message, isOwn, friend }) {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  return (
    <div className={clsx('flex items-end gap-2', isOwn ? 'flex-row-reverse' : 'flex-row')}>
      {!isOwn && <Avatar src={friend?.avatar} name={friend?.name} size="sm" />}

      <div className={clsx('flex max-w-[70%] flex-col', isOwn ? 'items-end' : 'items-start')}>
        {message.aiGenerated && (
          <span className="mb-0.5 flex items-center gap-1 text-[10px] font-medium text-primary-500">
            ✨ AI
          </span>
        )}

        {message.type === 'text' && (
          <div
            className={clsx(
              'rounded-2xl px-4 py-2 text-sm',
              isOwn
                ? 'rounded-br-sm bg-primary-600 text-white'
                : 'rounded-bl-sm bg-gray-100 text-gray-900 dark:bg-gray-700 dark:text-gray-100'
            )}
          >
            {message.content}
          </div>
        )}

        {message.type === 'image' && (
          <>
            <img
              src={message.content}
              alt="shared"
              onClick={() => setLightboxOpen(true)}
              className="max-h-56 cursor-pointer rounded-2xl object-cover shadow-soft"
            />
            <Modal isOpen={lightboxOpen} onClose={() => setLightboxOpen(false)}>
              <img src={message.content} alt="shared full size" className="w-full rounded-xl" />
            </Modal>
          </>
        )}

        {message.type === 'video' && (
          <video src={message.content} controls className="max-h-56 rounded-2xl shadow-soft" />
        )}

        <span className="mt-1 text-[10px] text-gray-400">{formatTime(message.timestamp)}</span>
      </div>
    </div>
  );
}
