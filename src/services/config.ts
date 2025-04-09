import R from './type';

export interface Database {
  host: string;
  username: string;
  password: string;
  database: string;
}

export interface VectorStore {
  host: string;
  port: number;
}

export interface Langfuse {
  publicKey: string;
  secretKey: string;
  host: string;
}

export interface Config {
  dataDir: string;
  langfuse: Langfuse;
  database: Database;
  vectorStore: VectorStore;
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
