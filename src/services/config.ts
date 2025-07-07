import R from './type';

export interface Database {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
}

export interface VectorStore {
  host: string;
  port: number;
}

export interface Neo4j {
  url: string;
  username: string;
  password: string;
}

export interface Langfuse {
  public_key: string;
  secret_key: string;
  host: string;
}

export interface Prompts {
  keyword_extract_prompt: string;
  rewrite_query_prompt: string;
  recognition_docs_prompt: string;
  recognition_picture_prompt: string;
  recognition_audio_prompt: string;
  qa_text_prompt: string;
  extraction_json_schema_prompt: string;
  json_schema_to_json_prompt: string;
  document_summary_prompt: string;
  concise_for_content: string;
}

export interface Config {
  data_dir: string;
  model: string;
  embeddings_model: string;
  rerank_model: string;
  langfuse: Langfuse;
  database: Database;
  vector_store: VectorStore;
  neo4j: Neo4j;
  prompts: Prompts;
}

const useConfigApi = () => {
  const read = (): Promise<R<Config>> => {
    return fetch('/backend/config/read', {
      method: 'GET',
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json().then());
  };

  const write = (config: Config): Promise<R<boolean>> => {
    return fetch('/backend/config/write', {
      method: 'POST',
      body: JSON.stringify(config),
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json().then());
  };

  return { read, write };
};

export default useConfigApi;
