import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { moderateReview } from '@/services/reviews/reviewService';
import { testimonialService } from '@/services/testimonialService';
import { ReviewCard } from '../../components/ReviewCard';
import type { ReviewCardStatus } from '../../components/ReviewCard/types';
import { StatusFilter } from '../../components/StatusFilter';
import { ListPager } from '../../components/ListPager';
import type { ReviewsTabItem } from './types';
import { PAGE_SIZE, useReviews } from './useReviews';

const FRONTEND_URL = (import.meta.env.VITE_FRONTEND_URL || 'https://modista-app.com').replace(/\/+$/, '');

const STATES: { id: ReviewCardStatus; label: string }[] = [
  { id: 'pending', label: 'Pendientes' },
  { id: 'approved', label: 'Aprobadas' },
  { id: 'rejected', label: 'Rechazadas' },
];

/** "Comentarios": approve, reject, answer or feature the reviews buyers leave. */
const ReviewsTab = () => {
  const [status, setStatus] = useState<ReviewCardStatus>('pending');
  const [busyId, setBusyId] = useState<string | null>(null);
  // Featuring copies the review into Testimonios; remember it so one click can't publish it twice.
  const [featuredIds, setFeaturedIds] = useState<ReadonlySet<string>>(new Set());
  const { state, page, setPage, reload } = useReviews(status);

  /** Runs one action on a review; resolves `true` when it worked so the card can close its form. */
  const run = async (review: ReviewsTabItem, action: () => Promise<unknown>, done: string, reloadAfter = true): Promise<boolean> => {
    setBusyId(review.id);
    try {
      await action();
      toast.success(done);
      if (reloadAfter) reload();
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo guardar.');
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const feature = async (review: ReviewsTabItem) => {
    await testimonialService.create({
      name: review.displayName,
      description: review.comment,
      role: 'Alumna verificada',
      avatarUrl: `${FRONTEND_URL}/avatars/${review.avatarId}.svg`,
      courseId: review.courseId,
      order: 0,
      isActive: true,
    });
    setFeaturedIds((previous) => new Set(previous).add(review.id));
  };

  const options = STATES.map((option) => ({ ...option, count: state.status === 'ready' ? state.counts[option.id] : undefined }));

  return (
    <section className="flex flex-col gap-4">
      <StatusFilter
        label="Estado de las reseñas"
        options={options}
        active={status}
        onChange={(next) => {
          setStatus(next);
          setPage(1);
        }}
      />

      {state.status === 'loading' && <p className="text-sm text-slate-500">Cargando reseñas…</p>}
      {state.status === 'error' && (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          <p>{state.message}</p>
          <button type="button" onClick={reload} className="mt-2 font-semibold underline">
            Reintentar
          </button>
        </div>
      )}
      {state.status === 'ready' && state.items.length === 0 && <p className="text-sm text-slate-500">No hay reseñas en este estado.</p>}
      {state.status === 'ready' &&
        state.items.map((review) => (
          <ReviewCard
            key={review.id}
            review={review}
            busy={busyId === review.id}
            featured={featuredIds.has(review.id)}
            onApprove={() => run(review, () => moderateReview(review.id, { status: 'approved' }), 'Reseña aprobada: ya se ve en el curso')}
            onReject={() => run(review, () => moderateReview(review.id, { status: 'rejected' }), 'Reseña rechazada')}
            onSaveReply={(text) => run(review, () => moderateReview(review.id, { adminReply: text }), 'Respuesta guardada')}
            onRemoveReply={() => run(review, () => moderateReview(review.id, { adminReply: null }), 'Respuesta quitada')}
            onFeature={() => run(review, () => feature(review), 'Agregada a Testimonios destacados', false)}
          />
        ))}
      {state.status === 'ready' && <ListPager page={page} total={state.total} pageSize={PAGE_SIZE} onChange={setPage} />}
    </section>
  );
};

export default ReviewsTab;
