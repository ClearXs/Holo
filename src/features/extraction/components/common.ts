import { ChunkParams } from '@/services/doc';

export type ExtractionApi = {
  getChunkParams: () => ChunkParams;
};
