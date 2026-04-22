import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function StarRating({ value, onChange, readonly = false, size = 'md' }: StarRatingProps) {
  const stars = [1, 2, 3, 4, 5];
  
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6 lg:h-7 lg:w-7',
    lg: 'h-10 w-10 lg:h-12 lg:w-12'
  };

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {stars.map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => onChange?.(star)}
          className={cn(
            "transition-all duration-200 outline-none p-1 -m-1",
            !readonly && "hover:scale-110 active:scale-90 touch-none",
            readonly ? "cursor-default" : "cursor-pointer"
          )}
        >
          <Star
            className={cn(
              sizeClasses[size],
              star <= value 
                ? "fill-warning text-warning drop-shadow-md" 
                : "text-slate-200 fill-slate-50"
            )}
          />
        </button>
      ))}
      <span className={cn(
        "ml-2 font-bold",
        size === 'sm' ? "text-xs" : "text-sm",
        value >= 4 ? "text-emerald-600" : value >= 3 ? "text-amber-600" : "text-rose-600"
      )}>
        {value > 0 ? value.toFixed(1) : ''}
      </span>
    </div>
  );
}
