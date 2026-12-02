import { useCallback, useEffect, useState } from 'react';
import * as campaignService from '../campaigns/service';
import { getTemplates } from '../../../services/chatService';
import { toTemplates, type TemplateRow } from '../utils/templates';
import type { Candidate, Campaign, CostEstimate } from '../campaigns/types';
import { notify } from '../../../components/shared/Toast';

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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    try {
      const [candidates, history] = await Promise.all([campaignService.getCandidates(filter, page), campaignService.getCampaigns()]);
      setRows(candidates.rows); setTotal(candidates.total); setCampaigns(history); setError('');
    } catch { setError('No se pudieron cargar los destinatarios o las campañas.'); }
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
  const toggle = (id: string) => setSelected(current => current.includes(id) ? current.filter(item => item !== id) : current.length < 100 ? [...current, id] : current);
  const saveConsent = async () => {
    if (!evidenceFor || evidence.trim().length < 10) return;
    setBusy(true);
    try { await campaignService.recordConsent(evidenceFor, evidence.trim()); setEvidenceFor(null); setEvidence(''); await refresh(); notify.success('Permiso registrado'); }
    catch { notify.error('No se pudo registrar el permiso'); }
    finally { setBusy(false); }
  };
  const revoke = async (id: string) => {
    if (!window.confirm('Quitar el permiso de WhatsApp registrado para esta inscripción?')) return;
    try { await campaignService.revokeConsent(id); setSelected(current => current.filter(item => item !== id)); await refresh(); notify.success('Permiso retirado'); }
    catch { notify.error('No se pudo retirar el permiso'); }
  };
  const send = async () => {
    if (!chosen || !selected.length || !costReviewed || !estimate) return;
    const costText = estimate.available ? `${estimate.amount.toLocaleString('es-AR', { style: 'currency', currency: estimate.currency })} aproximados` : 'sin estimación disponible';
    if (!window.confirm(`Iniciar recuperación para ${selected.length} personas con la plantilla ${chosen.name}, ${costText}? El costo final lo informa Meta después del envío.`)) return;
    setBusy(true);
    try { await campaignService.createCampaign(selected, chosen.name, chosen.language); setSelected([]); await refresh(); notify.success('Campaña iniciada'); }
    catch (cause) { notify.error(cause instanceof Error ? cause.message : 'No se pudo iniciar la campaña'); }
    finally { setBusy(false); }
  };
  const pause = async (id: string, paused: boolean) => {
    try { await campaignService.setPaused(id, paused); await refresh(); }
    catch { notify.error('No se pudo cambiar el estado'); }
  };
  return <div className="space-y-4 pb-8">
    <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Solo se envía a inscripciones pendientes de los últimos 30 días con permiso registrado para WhatsApp. Las reglas de Mila se configuran en Respuestas automáticas.</p>
    <div className="flex flex-wrap gap-2"><input aria-label="Filtrar por curso" placeholder="Filtrar por curso" value={course} onChange={event => setCourse(event.target.value)} className="rounded-lg border p-2" /><button type="button" onClick={() => { setPage(1); setFilter(course); }} className="rounded-lg border px-3">Filtrar</button><button type="button" onClick={() => void refresh()} className="rounded-lg border px-3">Actualizar</button></div>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    <div className="rounded-xl border bg-white p-3"><h2 className="mb-2 font-bold">Destinatarios recientes ({total})</h2>
      <ul className="divide-y">{rows.map(row => <li key={row._id} className="flex flex-wrap items-center gap-2 py-2 text-sm">
        <label className="flex min-w-0 flex-1 items-center gap-2"><input type="checkbox" checked={selected.includes(row._id)} disabled={!row.whatsappCampaignConsentAt || !row.contactPermission || Boolean(row.whatsappCampaignConsentRevokedAt) || (selected.length >= 100 && !selected.includes(row._id))} onChange={() => toggle(row._id)} /><span>{row.nombre} {row.apellido} · {row.courseTitle} · {row.celular}</span></label>
        {row.whatsappCampaignConsentAt && row.contactPermission && !row.whatsappCampaignConsentRevokedAt ? <button type="button" onClick={() => void revoke(row._id)} className="text-green-700 underline">Permiso registrado · retirar</button> : <button type="button" onClick={() => { setEvidenceFor(row._id); setEvidence(''); }} className="text-indigo-700 underline">Registrar permiso</button>}
      </li>)}</ul>
      {!rows.length && <p className="text-sm text-slate-500">No hay inscripciones para este filtro.</p>}
      <div className="mt-3 flex items-center gap-2 text-sm"><button disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</button><span>Página {page}</span><button disabled={page * 20 >= total} onClick={() => setPage(page + 1)}>Siguiente</button></div>
    </div>
    {evidenceFor && <div className="rounded-xl border bg-white p-3"><label className="block text-sm font-semibold">Referencia del permiso explícito para recibir WhatsApp de recuperación<input value={evidence} onChange={event => setEvidence(event.target.value)} placeholder="Fecha, canal y referencia verificable" className="mt-1 w-full rounded-lg border p-2" /></label><div className="mt-2 flex gap-2"><button disabled={busy || evidence.trim().length < 10} onClick={() => void saveConsent()} className="rounded-lg bg-indigo-600 px-3 py-2 text-white disabled:opacity-50">Guardar permiso</button><button onClick={() => setEvidenceFor(null)}>Cancelar</button></div></div>}
    <div className="rounded-xl border bg-white p-3"><h2 className="font-bold">Preparar campaña</h2><p className="text-sm">{selected.length}/100 seleccionados. La selección se conserva al cambiar de página.</p><select aria-label="Plantilla" value={templateId} onChange={event => setTemplateId(event.target.value)} className="my-2 max-w-full rounded-lg border p-2"><option value="">Elegir plantilla aprobada</option>{approved.map(template => <option key={template.id} value={template.id}>{template.name} ({template.language})</option>)}</select>
      {!approved.length && <p className="text-sm text-amber-800">La plantilla de recuperación aprobada no está disponible en Meta.</p>}
      <p className="text-sm">{!selected.length || !chosen ? 'Seleccioná destinatarios y una plantilla para calcular el costo.' : estimate?.available ? `Costo aproximado: ${estimate.amount.toLocaleString('es-AR', { style: 'currency', currency: estimate.currency })} (${estimate.basedOn} mensajes históricos). El costo final puede variar.` : 'Estimación no disponible: falta historial de costos de esta categoría en Meta.'}</p>
      {estimate && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={costReviewed} onChange={event => setCostReviewed(event.target.checked)} />{estimate.available ? 'Revisé el costo aproximado y entiendo que puede variar.' : 'Entiendo que no hay una estimación y Meta puede cobrar el envío.'}</label>}
      <button disabled={busy || !selected.length || !chosen || !estimate || !costReviewed} onClick={() => void send()} className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">Iniciar campaña</button>
    </div>
    <div className="rounded-xl border bg-white p-3"><h2 className="mb-2 font-bold">Campañas recientes</h2><p className="text-xs text-slate-500">El costo real quedará disponible al integrar las métricas de Meta con cada campaña.</p><ul className="space-y-2">{campaigns.map(campaign => <li key={campaign._id} className="flex flex-wrap items-center justify-between gap-2 border-t py-2 text-sm"><span>{campaign.templateName} · {campaign.status} · {campaign.recipients.filter(row => row.status === 'sent').length}/{campaign.recipients.length} aceptados por Meta · {campaign.recipients.filter(row => row.status === 'failed' || row.status === 'skipped').length} fallidos u omitidos</span>{campaign.status === 'running' && <button onClick={() => void pause(campaign._id, true)} className="underline">Pausar</button>}{campaign.status === 'paused' && <button onClick={() => void pause(campaign._id, false)} className="underline">Reanudar</button>}</li>)}</ul></div>
  </div>;
};
export default CampaignsTab;
