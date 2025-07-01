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

export type VendorAdd = {
  name?: string;
  icon?: string;
  base_url?: string;
  api_key?: string;
};

export type ModelAdd = {
  name: string;
  description?: string;
  vendor?: string;
  tags?: string[];
};

export type Prompts = {
  keyword_extract_prompt: string;
};

export type ChatOptions = {
  prompt: string;
  model: string;
  thread_key?: string;
  store_options?: ChatStoreOptions;
  model_options?: ModelOptions;
};

export type ChatStoreOptions = {
  token_limit: number;
};

export type ModelOptions = {
  temperature: number;
  max_tokens: number;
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

  const listVendors = (): Promise<R<Vendor[]>> => {
    return fetch('/backend/llm/vendors', {
      method: 'GET',
      headers: { 'content-type': 'json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  const addVendor = (vendor: VendorAdd): Promise<R<Vendor>> => {
    return fetch('/backend/llm/add_vendor', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(vendor),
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

  const removeVendor = (id: string): Promise<R<boolean>> => {
    return fetch(`/backend/llm/remove_vendor?id=${id}`, {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' },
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

  const addModel = (model: ModelAdd): Promise<R<ModelInfo>> => {
    return fetch(`/backend/llm/add_model`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(model),
    }).then((res) => {
      return res.json().then();
    });
  };

  const updateModelName = (id: string, name: string): Promise<R<boolean>> => {
    return fetch(`/backend/llm/update_model_name?id=${id}&name=${name}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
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

  const removeModel = (id: string): Promise<R<boolean>> => {
    return fetch(`/backend/llm/remove_model?id=${id}`, {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  const chat = ({
    prompt,
    model,
    thread_key,
    store_options,
    model_options,
  }: ChatOptions): Promise<R<string>> => {
    let url = `/backend/llm/chat?prompt=${prompt}&model=${model}`;
    if (thread_key) {
      url += `&thread_key=${thread_key}`;
    }
    return fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ store_options, model_options }),
    }).then((res) => {
      return res.json().then();
    });
  };

  const importModelsJson = (
    files: File[]
  ): Promise<R<{ imported_vendors: number; imported_models: number }>> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });
    return fetch('/backend/llm/import_vendor', {
      method: 'POST',
      body: formData,
    }).then((res) => {
      return res.json().then();
    });
  };

  return {
    availableModels,
    addVendor,
    updateVendor,
    removeVendor,
    listVendors,
    listModels,
    addModel,
    updateModelName,
    updateModelVendor,
    updateModelTags,
    removeModel,
    chat,
    importModelsJson,
  };
};

export default useLLMApi;
