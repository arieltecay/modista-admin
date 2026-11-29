import { FaRobot, FaUserCheck } from 'react-icons/fa';
import { formatResumeAt } from './format';
import type { BotControlMode, BotControlProps } from './types';

const statusText = ({ control, status }: BotControlProps) => {
  if (control?.mode === 'human') {
    return `Estás respondiendo vos. Mila vuelve ${control.resumeAt ? formatResumeAt(control.resumeAt, new Date()) : 'en 12 h'} si no escribís de nuevo.`;
  }
  if (control?.mode === 'bot') return 'Mila responde esta conversación';
  if (status === 'error') return 'No se pudo saber si Mila está respondiendo.';
  return 'Consultando quién responde…';
};

/** Bar under the thread header: who answers this WhatsApp chat, and the switch to take it or give it back. */
export const BotControl = (props: BotControlProps) => {
  const { control, status, saving, onChange } = props;
  const human = control?.mode === 'human';
  const next: BotControlMode = human ? 'bot' : 'human';
  const showButton = Boolean(control) || status === 'error';

  return (
    <div className={`flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 text-xs ${human ? 'border-amber-100 bg-amber-50 text-amber-900' : 'border-slate-100 bg-slate-50 text-slate-600'}`}>
      <p role="status" className="flex min-w-0 items-center gap-1.5">
        {human ? <FaUserCheck aria-hidden="true" className="shrink-0" /> : <FaRobot aria-hidden="true" className="shrink-0" />}
        <span>{statusText(props)}</span>
      </p>
      {showButton && (
        <button
          type="button"
          onClick={() => onChange(next)}
          disabled={saving}
          className="shrink-0 rounded-lg border border-current/20 bg-white px-2.5 py-1 font-semibold hover:bg-slate-100 disabled:opacity-50"
        >
          {human ? 'Devolver a Mila' : 'Tomar control'}
        </button>
      )}
    </div>
  );
};
