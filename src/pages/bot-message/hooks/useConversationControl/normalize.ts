import { isRecord } from '../../utils/guards';
import type { ConversationControl } from './types';

/** Only a well-formed answer counts: a wrong guess would tell the admin the bot is quiet when it is not. */
export const toControl = (data: unknown): ConversationControl | null => {
  if (!isRecord(data)) return null;
  if (data.mode === 'bot') return { mode: 'bot', resumeAt: null };
  if (data.mode === 'human' && typeof data.resumeAt === 'string' && !Number.isNaN(Date.parse(data.resumeAt))) {
    return { mode: 'human', resumeAt: data.resumeAt };
  }
  return null;
};
