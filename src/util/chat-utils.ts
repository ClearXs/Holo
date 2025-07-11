import { ChatMessage } from '@/store/message';
import { uniqueId } from 'lodash';

export function extractContent(chat: ChatMessage) {
  return chat.content.blocks[0].text?.includes('thinking')
    ? chat.content.blocks[0].text.split('<thinking>')[2]
    : chat.content.blocks[0].text;
}

export function extractThinking(chat: ChatMessage) {
  return chat.content.blocks[0].text?.split('<thinking>')[1] || '';
}

export function newChatMessage(
  role: 'user' | 'assistant' | 'system',
  text: string,
  id?: string,
  status: ChatMessage['status'] = 'complete'
): ChatMessage {
  return {
    id: id ?? uniqueId(),
    content: {
      role: role,
      blocks: [{ type: 'block_type', text: text }],
    },
    format: 'aui/v0',
    status: status,
  };
}
