export interface ThreadMessageView {
  id: string;
  body: string;
  time: string;
  inbound: boolean;
  kindLabel: string | null;
  failed: boolean;
}

/** Who answers the chat (Mila or a person) and the switch to change it. */
export interface ThreadControlView {
  /** Null while unknown. */
  control: { mode: 'bot' | 'human'; resumeAt: string | null } | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  saving: boolean;
  onChange: (mode: 'bot' | 'human') => void;
}

export interface ChatThreadProps {
  /** Full id of the person (e.g. +549…); null when no conversation is open. */
  title: string | null;
  channel: string;
  messages: ThreadMessageView[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  draft: string;
  sending: boolean;
  onDraftChange: (value: string) => void;
  onSend: () => void;
  onBack: () => void;
  onClear: () => void;
  onDeleteMessage: (id: string) => void;
  onSaveAsFaq: (body: string) => void;
  /** Why the person cannot be answered by hand right now, if that is the case. */
  replyBlockedReason?: string;
  /** What a manual reply will cause, shown above the reply box. */
  replyNotice?: string;
  /** Who answers the chat and the switch to change it; absent for channels that cannot be taken yet. */
  control?: ThreadControlView;
}
