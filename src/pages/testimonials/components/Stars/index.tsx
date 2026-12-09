import { StarIcon } from '@heroicons/react/24/solid';
import type { StarsProps } from './types';

const POSITIONS = [1, 2, 3, 4, 5];

export const Stars = ({ rating }: StarsProps) => (
  <span role="img" aria-label={`${rating} de 5 estrellas`} className="inline-flex gap-0.5">
    {POSITIONS.map((position) => (
      <StarIcon key={position} aria-hidden="true" className={`h-4 w-4 ${position <= rating ? 'text-amber-400' : 'text-slate-200'}`} />
    ))}
  </span>
);
