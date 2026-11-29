/** The open conversation: channel and id are all the API needs. */
export interface ControlTarget {
  key: string;
  platform: string;
  platformId: string;
}

export type ControlMode = 'bot' | 'human';

/** `GET|PUT /api/chat/:platform/:id/control`, normalized. `resumeAt` is null whenever the bot answers. */
export interface ConversationControl {
  mode: ControlMode;
  resumeAt: string | null;
}

export type ControlStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface ConversationControlState {
  /** Whether this conversation can be taken at all (WhatsApp only for now). */
  available: boolean;
  /** Null while unknown, and for channels that cannot be taken yet (Instagram). */
  control: ConversationControl | null;
  status: ControlStatus;
  saving: boolean;
  /** Re-reads the state in the background (after a manual reply, polling); a failure keeps the last one. */
  reload: () => void;
  setMode: (mode: ControlMode) => Promise<void>;
}
