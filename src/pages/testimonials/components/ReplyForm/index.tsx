import { useState } from 'react';
import type { ReplyFormProps } from './types';

const MAX_LENGTH = 500;

/** Public answer from Modista, shown under the review on the course page. */
export const ReplyForm = ({ initialValue, busy, onSave, onCancel }: ReplyFormProps) => {
  const [text, setText] = useState(initialValue);
  const trimmed = text.trim();

  return (
    <form
      className="mt-3 flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (trimmed) onSave(trimmed);
      }}
    >
      <label className="text-sm font-medium text-slate-700">
        Respuesta pública
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={MAX_LENGTH}
          rows={3}
          className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={busy || !trimmed} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50">
          Guardar respuesta
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg px-3 py-1.5 text-sm text-slate-600 ring-1 ring-slate-300">
          Cancelar
        </button>
      </div>
    </form>
  );
};
