import R from './type';

export type ModelInfo = {
  id: string;
  name: string;
  tags: string[];
  vendor: string;
  created: number;
  description: string;
};

export type Vendor = {
  id: string;
  name: string;
  icon: string;
  base_url: string;
  api_key: string;
};

export type Prompts = {
  keyword_extract_prompt: string;
};

const useLLMApi = () => {
  const availableModels = (): Promise<R<ModelInfo[]>> => {
    return fetch('/backend/llm/available_models', {
      method: 'GET',
      headers: { 'content-type': 'json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  const getDefaultPrompts = (): Promise<R<Prompts>> => {
    return fetch('/backend/llm/prompts', {
      method: 'GET',
      headers: { 'content-type': 'json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  const listVendors = (): Promise<R<Vendor[]>> => {
    return fetch('/backend/llm/vendors', {
      method: 'GET',
      headers: { 'content-type': 'json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  const updateVendor = (vendor: Vendor): Promise<R<boolean>> => {
    return fetch('/backend/llm/update_vendor', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(vendor),
    }).then((res) => {
      return res.json().then();
    });
  };

  const listModels = (): Promise<R<ModelInfo[]>> => {
    return fetch('/backend/llm/models', {
      method: 'GET',
      headers: { 'content-type': 'json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  const updateModelVendor = (
    id: string,
    vendor: string
  ): Promise<R<boolean>> => {
    return fetch(`/backend/llm/update_model_vendor?id=${id}&vendor=${vendor}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  const updateModelTags = (id: string, tags: string[]): Promise<R<boolean>> => {
    return fetch(`/backend/llm/update_model_tags?id=${id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(tags),
    }).then((res) => {
      return res.json().then();
    });
  };

  return {
    availableModels,
    getDefaultPrompts,
    updateVendor,
    listVendors,
    listModels,
    updateModelVendor,
    updateModelTags,
  };
};

export default useLLMApi;
