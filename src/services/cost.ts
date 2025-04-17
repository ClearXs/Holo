import R, { Filter, Page, Sort } from './type';

export const CBEVentType = {
  CHUNKING: 'chunking',
  NODE_PARSING: 'node_parsing',
  EMBEDDING: 'embedding',
  LLM: 'llm',
  QUERY: 'query',
  RETRIEVE: 'retrieve',
  SYNTHESIZE: 'synthesize',
  TREE: 'tree',
  SUB_QUESTION: 'sub_question',
  TEMPLATING: 'templating',
  FUNCTION_CALL: 'function_call',
  RERANKING: 'reranking',
  EXCEPTION: 'exception',
  AGENT_STEP: 'agent_step',
};

export type Cost = {
  id: string;
  event_type: string;
  payload: Record<string, object>;
  token?: number;
  event_id: string;
  create_id: number;
};

const useCostApi = () => {
  const page = (
    page: number,
    page_size: number,
    filters: Filter[] = [],
    sorts: Sort[] = []
  ): Promise<R<Page<Cost>>> => {
    const url = `/backend/cost/page?page=${page}&page_size=${page_size}`;

    return fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ filters, sorts }),
    }).then((response) => response.json());
  };

  return { page };
};

export default useCostApi;
