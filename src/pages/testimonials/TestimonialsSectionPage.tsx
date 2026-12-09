import { useState } from 'react';
import type { ReactElement } from 'react';
import { ChatBubbleBottomCenterTextIcon, EnvelopeIcon, StarIcon } from '@heroicons/react/24/outline';
import { SectionTabs } from '@/components/shared/SectionTabs';
import TestimonialsPage from './TestimonialsPage';
import ReviewsTab from './tabs/ReviewsTab';
import RequestsTab from './tabs/RequestsTab';

type TabId = 'reviews' | 'requests' | 'testimonials';

const TABS: { id: TabId; label: string; icon: ReactElement }[] = [
  { id: 'reviews', label: 'Comentarios', icon: <StarIcon className="h-4 w-4" /> },
  { id: 'requests', label: 'Envíos de mails', icon: <EnvelopeIcon className="h-4 w-4" /> },
  { id: 'testimonials', label: 'Testimonios destacados', icon: <ChatBubbleBottomCenterTextIcon className="h-4 w-4" /> },
];

const PANELS: Record<TabId, ReactElement> = {
  reviews: <ReviewsTab />,
  requests: <RequestsTab />,
  testimonials: <TestimonialsPage />,
};

/** "Testimonios": reviews left by buyers, the emails that ask for them, and the testimonials shown on the site. */
const TestimonialsSectionPage = () => {
  const [activeTab, setActiveTab] = useState<TabId>('reviews');

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Testimonios y reseñas</h1>
        <p className="mt-1 text-sm text-slate-500">
          Las reseñas de quienes compraron un curso se publican solo después de aprobarlas.
        </p>
      </header>

      <SectionTabs tabs={TABS} active={activeTab} onChange={setActiveTab} ariaLabel="Secciones de testimonios" />

      <div id={`panel-${activeTab}`} role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
        {PANELS[activeTab]}
      </div>
    </div>
  );
};

export default TestimonialsSectionPage;
