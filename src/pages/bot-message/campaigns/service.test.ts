import { beforeEach, describe, expect, it, vi } from 'vitest';
const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), delete: vi.fn() }));
vi.mock('../../../services/config/apiClient', () => ({ apiClient: api }));
import * as campaigns from './service';

describe('recovery campaign API contract', () => {
  beforeEach(() => Object.values(api).forEach(fn => fn.mockReset().mockResolvedValue({})));
  it('requests filtered candidates and a template-specific cost estimate', async () => {
    await campaigns.getCandidates('Camisas', 2);
    await campaigns.getEstimate(10, 'recordatorio_inscripcion_v1', 'es_AR');
    expect(api.get).toHaveBeenNthCalledWith(1, '/recovery-campaigns/candidates', { params: { course: 'Camisas', page: 2 } });
    expect(api.get).toHaveBeenNthCalledWith(2, '/recovery-campaigns/estimate', { params: { count: 10, templateName: 'recordatorio_inscripcion_v1', languageCode: 'es_AR' } });
  });
  it('starts only the selected ids and can pause a campaign', async () => {
    await campaigns.createCampaign(['abc'], 'recordatorio_inscripcion_v1', 'es_AR');
    await campaigns.setPaused('id', true);
    expect(api.post).toHaveBeenNthCalledWith(1, '/recovery-campaigns', { inscriptionIds: ['abc'], templateName: 'recordatorio_inscripcion_v1', languageCode: 'es_AR' });
    expect(api.post).toHaveBeenNthCalledWith(2, '/recovery-campaigns/id/pause');
  });
});
