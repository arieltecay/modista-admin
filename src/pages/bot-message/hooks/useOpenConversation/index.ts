import { useChatThread } from '../useChatThread';
import { useConversationControl } from '../useConversationControl';
import { usePolling } from '../usePolling';

/**
 * The open conversation with who answers it. While the inbox is visible, both refresh every 10 s, so new
 * messages and the bot's return show up without reopening. A manual reply re-reads the control even if it
 * failed: the API takes the chat before sending.
 */
export const useOpenConversation = (active: boolean, onHistoryChanged: () => void) => {
  const thread = useChatThread(onHistoryChanged);
  const control = useConversationControl(thread.selected);

  usePolling(active && thread.selected !== null, () => {
    thread.refresh();
    control.reload();
  });

  const send = async () => {
    await thread.send();
    control.reload();
  };

  return { thread, control, send };
};
