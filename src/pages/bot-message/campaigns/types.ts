export interface Candidate {
  _id: string;
  nombre: string;
  apellido: string;
  celular: string;
  courseTitle: string;
  fechaInscripcion: string;
  whatsappCampaignConsentAt?: string;
  whatsappCampaignConsentRevokedAt?: string;
  contactPermission: boolean;
}
export interface CandidatePage { rows: Candidate[]; total: number; page: number }
export interface CampaignRecipient { inscriptionId: string; status: 'pending' | 'processing' | 'sent' | 'failed' | 'skipped'; reason?: string }
export interface Campaign { _id: string; templateName: string; status: 'running' | 'paused' | 'complete' | 'needs_review'; recipients: CampaignRecipient[]; createdAt: string }
export type CostEstimate = { available: true; amount: number; currency: string; basedOn: number } | { available: false };
