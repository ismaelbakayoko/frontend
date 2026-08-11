import { cn } from '@/lib/utils';

function Star({ filled, className }: { filled: boolean; className?: string }): JSX.Element {
  return (
    <svg
      viewBox="0 0 20 20"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10 2.5l2.35 4.76 5.25.76-3.8 3.7.9 5.23L10 14.5l-4.7 2.45.9-5.23-3.8-3.7 5.25-.76L10 2.5z"
      />
    </svg>
  );
}

export function StarRating({ value, className }: { value: number; className?: string }): JSX.Element {
  return (
    <div className={cn('flex items-center gap-0.5 text-warning-500', className)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} filled={star <= Math.round(value)} className="h-4 w-4" />
      ))}
    </div>
  );
}

interface StarRatingInputProps {
  value: number;
  onChange: (value: number) => void;
}

export function StarRatingInput({ value, onChange }: StarRatingInputProps): JSX.Element {
  return (
    <div className="flex items-center gap-1 text-warning-500">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          aria-label={`${star} étoile${star > 1 ? 's' : ''}`}
        >
          <Star filled={star <= value} className="h-6 w-6" />
        </button>
      ))}
    </div>
  );
}
