import { useState } from 'react';
import { formatDay } from '../../utils/format';
import { ReplyForm } from '../ReplyForm';
import { Stars } from '../Stars';
import type { ReviewCardFlag, ReviewCardProps } from './types';

const FLAG_LABELS: Record<ReviewCardFlag, string> = {
  profanity: 'Posible insulto',
  link: 'Tiene un link',
  contact: 'Tiene datos de contacto',
};

const BUTTON = 'rounded-lg px-3 py-1.5 text-sm font-semibold disabled:opacity-50';

/** One review for the moderator: who wrote it, the automatic warnings and the actions. */
export const ReviewCard = ({ review, busy, featured, onApprove, onReject, onSaveReply, onRemoveReply, onFeature }: ReviewCardProps) => {
  const [replying, setReplying] = useState(false);
  const name = review.displayName;

  return (
    <article aria-label={`Reseña de ${name}`} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold text-slate-900">{name}</p>
          <p className="text-xs text-slate-500 [overflow-wrap:anywhere]">{`${review.buyerName} · ${review.email}`}</p>
        </div>
        <div className="text-right">
          <Stars rating={review.rating} />
          <p className="text-xs text-slate-500">{formatDay(review.createdAt)}</p>
        </div>
      </header>

      <p className="mt-1 text-xs font-medium text-indigo-700">{review.courseTitle}</p>
      {review.flags.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1">
          {review.flags.map((flag) => (
            <li key={flag} className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
              {FLAG_LABELS[flag]}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 whitespace-pre-line text-sm text-slate-700 [overflow-wrap:anywhere]">{review.comment}</p>

      {review.adminReply && !replying && (
        <blockquote className="mt-3 rounded-lg bg-indigo-50 p-3 text-sm text-slate-700">
          <span className="font-semibold">Respuesta de Modista: </span>
          {review.adminReply}
        </blockquote>
      )}
      {replying && (
        <ReplyForm
          initialValue={review.adminReply ?? ''}
          busy={busy}
          onSave={async (text) => {
            if (await onSaveReply(text)) setReplying(false);
          }}
          onCancel={() => setReplying(false)}
        />
      )}

      <footer className="mt-4 flex flex-wrap gap-2">
        {review.status !== 'approved' && (
          <button type="button" disabled={busy} onClick={onApprove} aria-label={`Aprobar reseña de ${name}`} className={`${BUTTON} bg-emerald-600 text-white`}>
            Aprobar
          </button>
        )}
        {review.status !== 'rejected' && (
          <button type="button" disabled={busy} onClick={onReject} aria-label={`Rechazar reseña de ${name}`} className={`${BUTTON} bg-white text-red-700 ring-1 ring-red-200`}>
            Rechazar
          </button>
        )}
        {!replying && (
          <button type="button" disabled={busy} onClick={() => setReplying(true)} aria-label={`Responder a ${name}`} className={`${BUTTON} bg-white text-slate-700 ring-1 ring-slate-300`}>
            {review.adminReply ? 'Editar respuesta' : 'Responder'}
          </button>
        )}
        {review.adminReply && !replying && (
          <button type="button" disabled={busy} onClick={onRemoveReply} aria-label={`Quitar respuesta a ${name}`} className={`${BUTTON} bg-white text-slate-700 ring-1 ring-slate-300`}>
            Quitar respuesta
          </button>
        )}
        {review.status === 'approved' && (
          <button type="button" disabled={busy || featured} onClick={onFeature} aria-label={`Destacar reseña de ${name} como testimonio`} className={`${BUTTON} bg-white text-indigo-700 ring-1 ring-indigo-200`}>
            {featured ? 'Ya destacada' : 'Destacar como testimonio'}
          </button>
        )}
      </footer>
    </article>
  );
};
