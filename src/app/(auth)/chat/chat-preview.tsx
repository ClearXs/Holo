import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import bash from 'highlight.js/lib/languages/bash';
import json from 'highlight.js/lib/languages/json';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import 'highlight.js/styles/github.css';
import 'highlight.js/styles/github-dark.css';
import './chat.scss';
import { ChatMessage } from '@/store/message';

import * as chatUtil from '@/util/chat-utils';
import { Loader2, X } from 'lucide-react';

type ThemeType = 'light' | 'dark' | 'system';

export default function ChatPreview({
  chat,
}: {
  chat: ChatMessage;
  themeReverse?: boolean;
}) {
  useEffect(() => {
    hljs.registerLanguage('javascript', javascript);
    hljs.registerLanguage('typescript', typescript);
    hljs.registerLanguage('bash', bash);
    hljs.registerLanguage('json', json);
    hljs.registerLanguage('html', xml);
    hljs.registerLanguage('css', css);
  }, []);
  const previewRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [mdTheme, setMdTheme] = useState<ThemeType>('light');
  const [htmlContent, setHtmlContent] = useState<string>('');

  const md = useRef<MarkdownIt | null>(null);

  const text = useMemo(() => chatUtil.extractContent(chat), [chat]);

  useEffect(() => {
    md.current = new MarkdownIt({
      html: true,
      linkify: true,
      typographer: true,
      highlight: function (str, lang): string {
        if (lang && hljs.getLanguage(lang)) {
          try {
            const themeClass = mdTheme === 'dark' ? 'hljs-dark' : 'hljs-light';
            return (
              `<pre class="hljs ${themeClass}"><code>` +
              hljs.highlight(str, { language: lang, ignoreIllegals: true })
                .value +
              '</code></pre>'
            );
          } catch {}
        }
        // 使用通用高亮
        const themeClass = mdTheme === 'dark' ? 'hljs-dark' : 'hljs-light';
        return (
          `<pre class="hljs ${themeClass}"><code>` +
          (md.current ? md.current.utils.escapeHtml(str) : str) +
          '</code></pre>'
        );
      },
    });

    md.current.renderer.rules.link_open = function (
      tokens,
      idx,
      options,
      env,
      self
    ) {
      tokens[idx].attrSet('target', '_blank');
      tokens[idx].attrSet('rel', 'noopener noreferrer');
      return self.renderToken(tokens, idx, options);
    };

    // Re-render content when instance is updated
    if (text) {
      setHtmlContent(md.current.render(text));
    }
  }, [mdTheme, text]);

  // 解析Markdown为HTML - 仅在md实例未更新时处理
  useEffect(() => {
    if (md.current && text) {
      setHtmlContent(md.current.render(text));
    } else if (!text) {
      setHtmlContent('');
    }
  }, [text]);

  useEffect(() => {
    if (theme === 'system') {
      if (
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
      ) {
        setMdTheme('dark');
      } else {
        setMdTheme('light');
      }
    } else {
      setMdTheme(theme as ThemeType);
    }
  }, [theme]);

  useEffect(() => {
    const matchMedia = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      if (theme === 'system') {
        const themeValue = matchMedia.matches ? 'dark' : 'light';
        setMdTheme(themeValue);
      }
    };
    matchMedia.addEventListener('change', handler);
    return () => {
      matchMedia.removeEventListener('change', handler);
    };
  }, [theme]);

  // 根据主题选择样式
  const getThemeClass = () => {
    if (mdTheme === 'dark') {
      return 'markdown-body markdown-dark';
    }
    return 'markdown-body';
  };

  // 应用高亮样式
  const getHighlightStyle = () => {
    return 'github';
  };

  return (
    <div className='flex-1 max-w-[calc(100vw-30px)] lg:max-w-[calc(100vw-440px)]'>
      {chat.status === 'wait' && (
        <Loader2 className='mr-2 h-4 w-4 animate-spin' />
      )}

      {chat.status === 'error' && (
        <p className='text-destructive flex flex-row gap-1'>
          <X /> {chat.reason}
        </p>
      )}
      {chat.status === 'incomplete' ||
        (chat.status === 'complete' && (
          <div
            ref={previewRef}
            className={getThemeClass()}
            dangerouslySetInnerHTML={{ __html: htmlContent }}
            data-highlight-style={getHighlightStyle()}
          />
        ))}
    </div>
  );
}
