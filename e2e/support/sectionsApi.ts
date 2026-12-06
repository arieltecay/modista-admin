import {
  channelsResponse, funnelResponse, journeyDetailResponse, journeysResponse, liveResponse, overviewResponse, qualityResponse, unknownRule, VISIT_ID,
} from '../../src/pages/acquisition/testing/fixtures';

const LONG_TITLE = 'Curso intensivo de moldería y confección de camisas, vestidos y sastrería femenina desde cero';
const LONG_VALUE = 'campania_de_noviembre_black_friday_remarketing_audiencia_similar_compradoras_2026';

const coupon = {
  id: 'c1', code: 'BLACKFRIDAYMODISTA2026', type: 'fixed', value: 125000, startsAt: '2026-11-01T03:00:00.000Z', endsAt: '2026-12-31T03:00:00.000Z',
  usedCount: 120, active: true, status: 'active', maxUses: 1000, courseId: 'course-1', courseTitle: LONG_TITLE, discountTotal: 12500000, netRevenue: 987654321,
};

export const couponDetail = {
  ...coupon,
  stats: {
    started: 240, uses: 120, discountTotal: 12500000, netRevenue: 987654321,
    daily: [{ day: '2026-11-18', uses: 3 }, { day: '2026-11-19', uses: 120 }],
    recent: [{ name: 'Maximiliana G.', status: 'pending', date: '2026-11-19T12:00:00.000Z', price: 1250000 }],
  },
};

const journeys = journeysResponse();

const invoice = {
  id: 'i1', status: 'authorized', environment: 'production', pointOfSale: 3, number: 128, total: 125000, attempts: 1,
  receiver: { name: 'Maximiliana Guadalupe Fernández Etchegaray', email: 'maximiliana.fernandez.etchegaray@example.com' },
  createdAt: '2026-11-19T12:00:00.000Z', issuedAt: '2026-11-19T12:00:00.000Z', courseTitle: LONG_TITLE,
  emailSentAt: '2026-11-19T12:01:00.000Z', publicUrl: 'https://modista-app.com/factura/a',
};

/** One invoice of each shape: with nothing to do yet, credited, and refused by ARCA. */
const invoices = [
  invoice,
  {
    ...invoice, id: 'i2', number: 129,
    creditNote: { status: 'authorized', pointOfSale: 3, number: 7, reason: `Baja del curso: ${LONG_VALUE}`, emailSentAt: '2026-11-20T12:00:00.000Z', publicUrl: 'https://modista-app.com/factura/b' },
  },
  { ...invoice, id: 'i3', status: 'failed', number: 130, publicUrl: undefined, emailSentAt: undefined, lastError: `10015: ${LONG_VALUE}` },
];

/** Admin course list rows: the longest real titles, categories and links side by side. */
const adminCourse = {
  _id: 'a1', id: 'a1', title: LONG_TITLE, category: 'CLASES LIBRES DE COSTURA', price: 48000, isPresencial: true, status: 'active',
  createdAt: '2026-09-01T12:00:00.000Z', deeplink: 'https://wa.me/1', videoUrl: 'https://youtu.be/a', coursePaid: 'https://modista-app.com/c',
};
const adminCourses = [adminCourse, { ...adminCourse, _id: 'a2', id: 'a2', category: 'Moldería y confeccion', isPresencial: false, status: 'inactive' }];

/** Deliberately long fictional data: what breaks a phone layout when a section does not wrap. */
const ANSWERS: Record<string, unknown> = {
  '/api/coupons': { items: [coupon, { ...coupon, id: 'c2', code: 'HOLA10', type: 'percent', value: 10, active: false, status: 'paused', maxUses: null }], page: 1, limit: 10, total: 25 },
  '/api/coupons/c1': couponDetail,
  '/api/invoices': { items: invoices, page: 1, limit: 20, total: 3 },
  '/api/coupons/summary': { activeCoupons: 12, uses: 340, discountTotal: 12500000, netRevenue: 987654321 },
  '/api/courses/admin': { data: adminCourses, total: 2 },
  '/api/courses': [{ _id: 'm1', uuid: 'course-1', id: 'course-1', title: LONG_TITLE, price: 125000 }],
  '/api/admin/acquisition/overview': overviewResponse({ revenue: 987654321, unlinked: { leads: 1, purchases: 1, partialPayments: 0, revenue: 5000 } }),
  '/api/admin/acquisition/channels': channelsResponse({ unlinked: { leads: 1, purchases: 1, partialPayments: 0, revenue: 5000 } }),
  '/api/admin/acquisition/funnel': funnelResponse(),
  '/api/admin/acquisition/quality': qualityResponse([unknownRule]),
  '/api/admin/acquisition/live': liveResponse(),
  '/api/admin/acquisition/journeys': { ...journeys, data: { journeys: journeys.data.journeys.map((journey) => ({ ...journey, landingSlug: LONG_VALUE })) } },
  [`/api/admin/acquisition/journeys/${VISIT_ID}`]: journeyDetailResponse(LONG_VALUE),
  '/api/dashboard/stats': { totalRevenue: 987654321, totalInscriptions: 1240, paidInscriptions: 815 },
  '/api/dashboard/performance': [
    { _id: 'course-1', courseTitle: LONG_TITLE, totalInscribed: 1240, paidInscribed: 815 },
    { _id: 'course-2', courseTitle: 'Moldería básica', totalInscribed: 12, paidInscribed: 0 },
  ],
  '/api/dashboard/meta-whatsapp': { sent: 123456, delivered: 120034, read: 98765, failed: 1234, trackedSince: '2026-12-02T15:00:00.000Z' },
  '/api/dashboard/whatsapp-meta-analytics': {
    pricing: {
      available: true, since: '2026-11-01T00:00:00.000Z', currency: 'ARS', volume: 225, cost: 1959.35,
      byCategory: [{ category: 'UTILITY', volume: 52, cost: 1959.35 }, { category: LONG_VALUE, volume: 173, cost: 0 }],
      byType: [],
    },
    templates: {
      available: true, since: '2026-11-01T00:00:00.000Z', truncated: true,
      items: [{ templateId: 't1', name: LONG_VALUE, sent: 123456, delivered: 120034, read: 98765, clicked: 0, cost: 9876543.21 }],
    },
  },
  '/api/funnel/stats': { funnel: [{ step: 'course_detail_view', uniqueSessions: 5400 }, { step: LONG_VALUE, uniqueSessions: 12 }] },
};

const FILTERS = ['from', 'to', 'timezone'];
const DASHBOARD_RANGE = ['startDate', 'endDate'];
const REPORT = [...FILTERS, 'reportingMode', 'perspective', 'outcomeWindowDays'];
/** Query params each path sends today; any other makes the call unexpected. */
const PARAMS: Record<string, string[]> = {
  '/api/dashboard/stats': DASHBOARD_RANGE,
  '/api/dashboard/performance': DASHBOARD_RANGE,
  '/api/dashboard/meta-whatsapp': DASHBOARD_RANGE,
  '/api/dashboard/whatsapp-meta-analytics': DASHBOARD_RANGE,
  '/api/funnel/stats': DASHBOARD_RANGE,
  '/api/coupons': ['page', 'limit'],
  '/api/courses/admin': ['page', 'limit', 'sortBy', 'sortOrder', 'search'],
  '/api/invoices': ['page', 'limit'],
  '/api/admin/acquisition/overview': REPORT,
  '/api/admin/acquisition/channels': REPORT,
  '/api/admin/acquisition/funnel': REPORT,
  '/api/admin/acquisition/quality': FILTERS,
  '/api/admin/acquisition/live': ['windowMinutes'],
  '/api/admin/acquisition/journeys': [...FILTERS, 'page', 'limit'],
};

/** Read-only answers for the sections other than Messages. */
export const sectionsAnswer = (method: string, path: string, params: string[]): unknown =>
  method === 'GET' && params.every((param) => (PARAMS[path] ?? []).includes(param)) ? ANSWERS[path] : undefined;
