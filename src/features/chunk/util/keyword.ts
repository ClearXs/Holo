import { Chunk } from '@/services/chunk';

export const getKeywords = (chunk: Chunk): string[] => {
  const keywords =
    (chunk.metadata &&
      chunk.metadata._keywords &&
      JSON.parse(chunk.metadata._keywords)) ||
    [];

  return keywords;
};
