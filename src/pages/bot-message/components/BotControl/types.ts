export type BotControlMode = 'bot' | 'human';

export interface BotControlProps {
  /** Null while unknown. */
  control: { mode: BotControlMode; resumeAt: string | null } | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  saving: boolean;
  onChange: (mode: BotControlMode) => void;
}
