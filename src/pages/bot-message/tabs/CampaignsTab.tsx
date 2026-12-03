import { useCallback, useEffect, useState } from 'react';
import * as campaignService from '../campaigns/service';
import { getTemplates } from '../../../services/chatService';
import { toTemplates, type TemplateRow } from '../utils/templates';
import type { Candidate, Campaign, CostEstimate } from '../campaigns/types';
import { notify } from '../../../components/shared/Toast';
import GlobalModal from '../../../components/shared/GlobalModal';
import { ConfirmDialog } from '../../../components/shared/ConfirmDialog';

const CampaignsTab = () => {
  const [course, setCourse] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Candidate[]>([]);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [templateId, setTemplateId] = useState('');
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [estimate, setEstimate] = useState<CostEstimate | null>(null);
  const [costReviewed, setCostReviewed] = useState(false);
  const [evidenceFor, setEvidenceFor] = useState<string | null>(null);
  const [evidence, setEvidence] = useState('');
  const [revokeFor, setRevokeFor] = useState<string | null>(null);
  const [sendSummary, setSendSummary] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [candidates, history] = await Promise.all([campaignService.getCandidates(filter, page), campaignService.getCampaigns()]);
      setRows(candidates.rows); setTotal(candidates.total); setCampaigns(history); setError('');
    } catch { setError('No se pudieron cargar los destinatarios o las campañas.'); }
    finally { setLoading(false); }
  }, [filter, page]);
  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => { void getTemplates().then(data => setTemplates(toTemplates(data))).catch(() => setError('No se pudieron cargar las plantillas.')); }, []);
  useEffect(() => {
    setEstimate(null); setCostReviewed(false);
    const template = templates.find(item => item.id === templateId);
    if (!selected.length || !template) return;
    let cancelled = false;
    void campaignService.getEstimate(selected.length, template.name, template.language)
      .then(value => { if (!cancelled) setEstimate(value); })
      .catch(() => { if (!cancelled) setEstimate({ available: false }); });
    return () => { cancelled = true; };
  }, [selected.length, templateId, templates]);
  useEffect(() => { const timer = window.setInterval(() => { void campaignService.getCampaigns().then(setCampaigns).catch(() => {}); }, 15000); return () => window.clearInterval(timer); }, []);
  const approved = templates.filter(template => template.status === 'APPROVED' && template.name === 'recordatorio_inscripcion_v1');
  const chosen = approved.find(template => template.id === templateId);
  const pages = Math.max(1, Math.ceil(total / 20));
  const selectedCandidate = rows.find(row => row._id === evidenceFor);
  const toggle = (id: string) => setSelected(current => current.includes(id) ? current.filter(item => item !== id) : current.length < 100 ? [...current, id] : current);
  const saveConsent = async () => {
    if (!evidenceFor || evidence.trim().length < 10) return;
    setBusy(true);
    try { await campaignService.recordConsent(evidenceFor, evidence.trim()); setEvidenceFor(null); setEvidence(''); await refresh(); notify.success('Permiso registrado'); }
    catch { notify.error('No se pudo registrar el permiso'); }
    finally { setBusy(false); }
  };
  const revoke = async () => {
    if (!revokeFor) return;
    const id = revokeFor;
    setBusy(true);
    try { await campaignService.revokeConsent(id); setSelected(current => current.filter(item => item !== id)); setRevokeFor(null); await refresh(); notify.success('Permiso retirado'); }
    catch { notify.error('No se pudo retirar el permiso'); }
    finally { setBusy(false); }
  };
  const costText = !estimate ? '' : estimate.available ? `${estimate.amount.toLocaleString('es-AR', { style: 'currency', currency: estimate.currency })} aproximados` : 'sin estimación disponible';
  const send = async () => {
    if (!chosen || !selected.length || !costReviewed || !estimate) return;
    setBusy(true);
    try { await campaignService.createCampaign(selected, chosen.name, chosen.language); setSelected([]); setSendSummary(null); await refresh(); notify.success('Campaña iniciada'); }
    catch (cause) { notify.error(cause instanceof Error ? cause.message : 'No se pudo iniciar la campaña'); }
    finally { setBusy(false); }
  };
  const pause = async (id: string, paused: boolean) => {
    try { await campaignService.setPaused(id, paused); await refresh(); }
    catch { notify.error('No se pudo cambiar el estado'); }
  };
  return <div className="space-y-5 pb-8 text-slate-800">
    <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900">Solo se envía a inscripciones pendientes de los últimos 30 días con permiso registrado para WhatsApp. Las reglas de Mila se configuran en Respuestas automáticas.</p>
    <div className="flex flex-wrap items-end gap-2">
      <label className="min-w-48 flex-1 text-sm font-medium text-slate-700 sm:max-w-sm">Buscar por curso
        <input aria-label="Filtrar por curso" placeholder="Nombre del curso" value={course} onChange={event => setCourse(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { setPage(1); setFilter(course.trim()); } }} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
      </label>
      <button type="button" onClick={() => { setPage(1); setFilter(course.trim()); }} className="rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">Filtrar</button>
      <button type="button" onClick={() => void refresh()} disabled={loading} className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">{loading ? 'Actualizando…' : 'Actualizar'}</button>
    </div>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <section aria-label="Destinatarios recientes" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-4 sm:px-5">
        <h2 className="text-base font-bold text-slate-900">Destinatarios recientes <span className="ml-1 rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-700">{total}</span></h2>
        <p className="mt-1 text-sm text-slate-600">Seleccioná las personas con permiso verificado. «Registrar permiso» documenta una autorización previa; no envía una solicitud al cliente.</p>
      </div>
      <ul className="divide-y divide-slate-100">{rows.map(row => {
        const permitted = Boolean(row.whatsappCampaignConsentAt && row.contactPermission && !row.whatsappCampaignConsentRevokedAt);
        const atLimit = selected.length >= 100 && !selected.includes(row._id);
        return <li key={row._id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5">
          <label className="flex min-w-0 items-start gap-3">
            <input type="checkbox" aria-label={`Seleccionar a ${row.nombre} ${row.apellido}`} checked={selected.includes(row._id)} disabled={!permitted || atLimit} onChange={() => toggle(row._id)} className="mt-1 h-4 w-4 shrink-0 accent-indigo-600 disabled:cursor-not-allowed" />
            <span className="min-w-0">
              <span className="block font-semibold text-slate-900">{row.nombre} {row.apellido}</span>
              <span className="mt-0.5 block text-sm text-slate-600">{row.courseTitle}</span>
              <span className="mt-1 block text-xs text-slate-500">WhatsApp: {row.celular}</span>
              {!permitted && <span className="mt-1 block text-xs font-medium text-amber-700">Primero registrá un permiso verificable para poder seleccionar.</span>}
              {atLimit && <span className="mt-1 block text-xs font-medium text-amber-700">Llegaste al máximo de 100 destinatarios.</span>}
            </span>
          </label>
          {permitted
            ? <button type="button" onClick={() => setRevokeFor(row._id)} className="self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 sm:shrink-0">Permiso registrado · retirar</button>
            : <button type="button" onClick={() => { setEvidenceFor(row._id); setEvidence(''); }} className="self-start rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 sm:shrink-0">Registrar permiso</button>}
        </li>;
      })}</ul>
      {!rows.length && <p className="px-5 py-8 text-center text-sm text-slate-500">No hay inscripciones para este filtro.</p>}
      <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 text-sm sm:justify-end sm:px-5">
        <button type="button" disabled={page === 1 || loading} onClick={() => setPage(current => current - 1)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40">Anterior</button>
        <span className="whitespace-nowrap text-slate-600">Página {page} de {pages}</span>
        <button type="button" disabled={page >= pages || loading} onClick={() => setPage(current => current + 1)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40">Siguiente</button>
      </div>
    </section>
    <GlobalModal isOpen={Boolean(evidenceFor)} onClose={() => { if (!busy) setEvidenceFor(null); }} title="Registrar permiso de WhatsApp" footer={<>
      <button type="button" disabled={busy || evidence.trim().length < 10} onClick={() => void saveConsent()} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">{busy ? 'Guardando…' : 'Guardar permiso'}</button>
      <button type="button" disabled={busy} onClick={() => setEvidenceFor(null)} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50">Cancelar</button>
    </>}>
      <p className="text-sm font-semibold text-slate-900">{selectedCandidate?.nombre} {selectedCandidate?.apellido}</p>
      <p className="mt-2 rounded-lg bg-amber-50 p-3 text-sm leading-relaxed text-amber-900"><strong>No solicita permiso al cliente.</strong> Solo registra un consentimiento explícito que ya obtuviste para recibir mensajes de recuperación por WhatsApp. Si no tenés esa autorización, no lo registres.</p>
      <label className="mt-4 block text-sm font-medium text-slate-700">Referencia verificable del permiso
        <textarea value={evidence} onChange={event => setEvidence(event.target.value)} maxLength={500} rows={3} placeholder="Fecha, canal y referencia verificable" className="mt-1 block w-full resize-y rounded-lg border border-slate-300 p-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
      </label>
      <p className="mt-1 text-xs text-slate-500">Ejemplo: formulario del 01/12/2026, casilla WhatsApp marcada, registro #123. Mínimo 10 caracteres.</p>
    </GlobalModal>
    <ConfirmDialog isOpen={revokeFor !== null} title="Retirar permiso de WhatsApp" message="Esta inscripción deja de poder recibir campañas de recuperación hasta que registres un permiso nuevo." confirmLabel="Retirar permiso" busy={busy} onConfirm={() => void revoke()} onClose={() => setRevokeFor(null)} />
    <ConfirmDialog isOpen={sendSummary !== null} tone="primary" title="Iniciar campaña de recuperación" message={sendSummary ?? ''} confirmLabel="Iniciar campaña" busy={busy} onConfirm={() => void send()} onClose={() => setSendSummary(null)} />
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><h2 className="font-bold">Preparar campaña</h2><p className="text-sm">{selected.length}/100 seleccionados. La selección se conserva al cambiar de página.</p><select aria-label="Plantilla" value={templateId} onChange={event => setTemplateId(event.target.value)} className="my-2 max-w-full rounded-lg border border-slate-300 bg-white p-2"><option value="">Elegir plantilla aprobada</option>{approved.map(template => <option key={template.id} value={template.id}>{template.name} ({template.language})</option>)}</select>
      {!approved.length && <p className="text-sm text-amber-800">La plantilla de recuperación aprobada no está disponible en Meta.</p>}
      <p className="text-sm">{!selected.length || !chosen ? 'Seleccioná destinatarios y una plantilla para calcular el costo.' : estimate?.available ? `Costo aproximado: ${estimate.amount.toLocaleString('es-AR', { style: 'currency', currency: estimate.currency })} (${estimate.basedOn} mensajes históricos). El costo final puede variar.` : 'Estimación no disponible: falta historial de costos de esta categoría en Meta.'}</p>
      {estimate && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={costReviewed} onChange={event => setCostReviewed(event.target.checked)} />{estimate.available ? 'Revisé el costo aproximado y entiendo que puede variar.' : 'Entiendo que no hay una estimación y Meta puede cobrar el envío.'}</label>}
      <button disabled={busy || !selected.length || !chosen || !estimate || !costReviewed} onClick={() => setSendSummary(`Se envía a ${selected.length} ${selected.length === 1 ? 'persona' : 'personas'} con la plantilla ${chosen?.name ?? ''}, ${costText}. El costo final lo informa Meta después del envío.`)} className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">Iniciar campaña</button>
    </div>
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><h2 className="mb-2 font-bold">Campañas recientes</h2><p className="text-xs text-slate-500">El costo real quedará disponible al integrar las métricas de Meta con cada campaña.</p><ul className="space-y-2">{campaigns.map(campaign => <li key={campaign._id} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 py-2 text-sm"><span>{campaign.templateName} · {campaign.status} · {campaign.recipients.filter(row => row.status === 'sent').length}/{campaign.recipients.length} aceptados por Meta · {campaign.recipients.filter(row => row.status === 'failed' || row.status === 'skipped').length} fallidos u omitidos</span>{campaign.status === 'running' && <button onClick={() => void pause(campaign._id, true)} className="underline">Pausar</button>}{campaign.status === 'paused' && <button onClick={() => void pause(campaign._id, false)} className="underline">Reanudar</button>}</li>)}</ul></div>
  </div>;
};
export default CampaignsTab;
