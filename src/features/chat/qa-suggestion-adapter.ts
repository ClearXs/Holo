import { SuggestionAdapter, ThreadSuggestion } from '@assistant-ui/react';
import { useMemo } from 'react';

const useQASuggestionAdapter = () => {
  const qaSuggestionAdapter = useMemo<SuggestionAdapter>(() => {
    return {
      generate: (options) => {
        debugger;
        const suggestion: ThreadSuggestion[] = [];
        return Promise.resolve(suggestion);
      },
    };
  }, []);

  return qaSuggestionAdapter;
};

export default useQASuggestionAdapter;
