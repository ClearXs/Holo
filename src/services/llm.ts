import R from './type';

export type ModelInfo = {
  slug: string;
  hf_slug: string;
  updated_at: string;
  created_at: string;
  hf_updated_at: string | null;
  name: string;
  short_name: string;
  author: string;
  description: string;
  model_version_group_id: string | null;
  context_length: number;
  input_modalities: string[];
  output_modalities: string[];
  has_text_output: boolean;
  group: string;
  instruct_type: string | null;
  default_system: string | null;
  default_stops: any[];
  hidden: boolean;
  router: string | null;
  warning_message: string | null;
  permaslug: string;
  reasoning_config: string | null;
  endpoint: {
    id: string;
    name: string;
    context_length: number;
    model: {
      slug: string;
      hf_slug: string;
      updated_at: string;
      created_at: string;
      hf_updated_at: string | null;
      name: string;
      short_name: string;
      author: string;
      description: string;
      model_version_group_id: string | null;
      context_length: number;
      input_modalities: string[];
      output_modalities: string[];
      has_text_output: boolean;
      group: string;
      instruct_type: string | null;
      default_system: string | null;
      default_stops: any[];
      hidden: boolean;
      router: string | null;
      warning_message: string | null;
      permaslug: string;
      reasoning_config: string | null;
    };
    model_variant_slug: string;
    model_variant_permaslug: string;
    provider_name: string;
    provider_info: {
      name: string;
      displayName: string;
      baseUrl: string;
      dataPolicy: {
        termsOfServiceURL: string;
        training: boolean;
      };
      hasChatCompletions: boolean;
      hasCompletions: boolean;
      isAbortable: boolean;
      moderationRequired: boolean;
      group: string;
      editors: any[];
      owners: any[];
      isMultipartSupported: boolean;
      statusPageUrl: string | null;
      byokEnabled: boolean;
      isPrimaryProvider: boolean;
      icon: {
        url: string;
      };
    };
    provider_display_name: string;
    provider_model_id: string;
    provider_group: string;
    is_cloaked: boolean;
    quantization: string;
    variant: string;
    is_self_hosted: boolean;
    can_abort: boolean;
    max_prompt_tokens: number | null;
    max_completion_tokens: number | null;
    max_prompt_images: number;
    max_tokens_per_image: number;
    supported_parameters: string[];
    is_byok: boolean;
    moderation_required: boolean;
    data_policy: {
      termsOfServiceURL: string;
      training: boolean;
    };
    pricing: {
      prompt: string;
      completion: string;
      image: string;
      request: string;
      web_search: string;
      internal_reasoning: string;
      discount: number;
    };
    is_hidden: boolean;
    is_deranked: boolean;
    is_disabled: boolean;
    supports_tool_parameters: boolean;
    supports_reasoning: boolean;
    supports_multipart: boolean;
    limit_rpm: number | null;
    limit_rpd: number | null;
    has_completions: boolean;
    has_chat_completions: boolean;
    features: {
      supported_parameters: object;
    };
    provider_region: string | null;
  };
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

  return { availableModels };
};

export default useLLMApi;
