import clsx from 'clsx';
import { getInitial } from '../../utils/helpers';

const SIZE_CLASSES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-12 w-12 text-base',
  lg: 'h-20 w-20 text-2xl',
};

// A small fixed palette of gradients so the same name always gets the same colour.
const GRADIENTS = [
  'from-red-400 to-rose-500',
  'from-orange-400 to-amber-500',
  'from-amber-400 to-yellow-500',
  'from-emerald-400 to-teal-500',
  'from-teal-400 to-cyan-500',
  'from-sky-400 to-blue-500',
  'from-indigo-400 to-primary-500',
  'from-primary-400 to-purple-500',
  'from-pink-400 to-rose-500',
];

function gradientForName(name = '') {
  const code = name.charCodeAt(0) || 0;
  return GRADIENTS[code % GRADIENTS.length];
}

/**
 * src / name / size — same API as Assignment 1.
 * online — optional (Assignment 2): draws a small green dot for chat/friends.
 */
export default function Avatar({ src, name = '', size = 'md', online, className = '' }) {
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  const inner = src ? (
    <img
      src={src}
      alt={name || 'avatar'}
      className={clsx(sizeClass, 'rounded-full border-2 border-white object-cover dark:border-gray-800', className)}
    />
  ) : (
    <div
      className={clsx(
        sizeClass,
        'bg-gradient-to-br',
        gradientForName(name),
        'flex items-center justify-center rounded-full font-semibold text-white shadow-soft',
        className
      )}
      aria-label={name || 'user'}
    >
      {getInitial(name)}
    </div>
  );

  if (online === undefined) return inner;

  return (
    <span className="relative inline-block">
      {inner}
      <span
        className={clsx(
          'absolute bottom-0 right-0 block rounded-full border-2 border-white dark:border-gray-800',
          size === 'lg' ? 'h-4 w-4' : 'h-2.5 w-2.5',
          online ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'
        )}
      />
    </span>
  );
}
