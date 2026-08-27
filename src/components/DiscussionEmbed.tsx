import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, MessageSquare, AlertCircle } from 'lucide-react';

export interface DisqusEmbedConfig {
  url?: string;
  identifier?: string;
  title?: string;
  language?: string;
  category_id?: string;
  onNewComment?: (comment: unknown) => void;
}

export interface DiscussionEmbedProps {
  shortname: string;
  config: DisqusEmbedConfig;
  className?: string;
}

export interface CommentCountProps {
  shortname: string;
  config: DisqusEmbedConfig;
  className?: string;
  children?: React.ReactNode;
}

declare global {
  interface Window {
    DISQUS?: {
      reset: (options: {
        reload: boolean;
        config?: (this: {
          page: {
            identifier?: string;
            url?: string;
            title?: string;
            category_id?: string;
          };
          language?: string;
        }) => void;
      }) => void;
    };
    DISQUSWIDGETS?: {
      getCount: (options?: { reset?: boolean }) => void;
    };
    disqus_config?: (this: {
      page: {
        identifier?: string;
        url?: string;
        title?: string;
        category_id?: string;
      };
      language?: string;
    }) => void;
    disqus_shortname?: string;
  }
}

export const DiscussionEmbed: React.FC<DiscussionEmbedProps> = ({
  shortname,
  config,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadError, setLoadError] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const { url, identifier, title, language } = config;

  useEffect(() => {
    if (!shortname) return;

    let isMounted = true;
    setIsLoading(true);
    setLoadError(false);

    const loadDisqus = () => {
      try {
        const cleanUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
        const cleanId = identifier || 'busbuddy-main';
        const cleanTitle = title || document.title || 'BusBuddy Singapore';
        const cleanLang = language || 'zh_TW';

        if (window.DISQUS) {
          // DISQUS is already loaded in the page, trigger reset
          try {
            window.DISQUS.reset({
              reload: true,
              config: function () {
                this.page.identifier = cleanId;
                this.page.url = cleanUrl;
                this.page.title = cleanTitle;
                this.language = cleanLang;
              },
            });
            if (isMounted) setIsLoading(false);
          } catch (resetErr) {
            console.warn('Disqus reset non-critical error:', resetErr);
            if (isMounted) setIsLoading(false);
          }
        } else {
          // First time loading Disqus script
          window.disqus_config = function () {
            this.page.identifier = cleanId;
            this.page.url = cleanUrl;
            this.page.title = cleanTitle;
            this.language = cleanLang;
          };

          const scriptId = 'disqus-embed-script';
          const existingScript = document.getElementById(scriptId);

          if (!existingScript) {
            const script = document.createElement('script');
            script.id = scriptId;
            script.src = `https://${shortname}.disqus.com/embed.js`;
            script.setAttribute('data-timestamp', String(+new Date()));
            script.async = true;
            script.crossOrigin = 'anonymous';

            script.onload = () => {
              if (isMounted) setIsLoading(false);
            };

            script.onerror = () => {
              if (isMounted) {
                setLoadError(true);
                setIsLoading(false);
              }
            };

            (document.head || document.body).appendChild(script);
          } else {
            if (isMounted) setIsLoading(false);
          }
        }
      } catch (err) {
        console.warn('Disqus loading issue:', err);
        if (isMounted) {
          setLoadError(true);
          setIsLoading(false);
        }
      }
    };

    const timeout = setTimeout(loadDisqus, 100);

    return () => {
      isMounted = false;
      clearTimeout(timeout);
    };
  }, [shortname, url, identifier, title, language]);

  return (
    <div className={`disqus-container relative w-full ${className}`}>
      {isLoading && (
        <div className="flex items-center justify-center py-8 text-slate-400 text-sm">
          <div className="w-4 h-4 border-2 border-slate-300 border-t-[#0f4c75] rounded-full animate-spin mr-2" />
          Loading community comments...
        </div>
      )}

      {loadError && (
        <div className="p-5 bg-amber-50/80 border border-amber-200 rounded-xl text-slate-700 text-sm">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-amber-900 mb-1">Disqus Comments Notice</p>
              <p className="text-xs text-slate-600 mb-3">
                If third-party cookies or scripts are restricted in this preview frame, you can open the discussion directly or test on the live deployment.
              </p>
              {url && (
                <a
                  href={`https://${shortname}.disqus.com`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#0f4c75] hover:text-[#0b3856] underline"
                >
                  <span>View discussion on Disqus ({shortname})</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      <div id="disqus_thread" ref={containerRef} className="min-h-[160px]" />
    </div>
  );
};

export const CommentCount: React.FC<CommentCountProps> = ({
  shortname,
  config,
  className = '',
  children = 'Comments',
}) => {
  const { identifier, url } = config;

  useEffect(() => {
    if (!shortname) return;

    let isMounted = true;
    const loadCountScript = () => {
      try {
        if (window.DISQUSWIDGETS) {
          window.DISQUSWIDGETS.getCount({ reset: true });
        } else {
          const scriptId = 'dsq-count-scr';
          const existingScript = document.getElementById(scriptId);

          if (!existingScript) {
            const script = document.createElement('script');
            script.id = scriptId;
            script.src = `https://${shortname}.disqus.com/count.js`;
            script.async = true;
            script.crossOrigin = 'anonymous';

            script.onload = () => {
              if (isMounted && window.DISQUSWIDGETS) {
                window.DISQUSWIDGETS.getCount({ reset: true });
              }
            };

            (document.head || document.body).appendChild(script);
          } else if (window.DISQUSWIDGETS) {
            window.DISQUSWIDGETS.getCount({ reset: true });
          }
        }
      } catch (err) {
        console.warn('Disqus count load warning:', err);
      }
    };

    const timeout = setTimeout(loadCountScript, 150);
    return () => {
      isMounted = false;
      clearTimeout(timeout);
    };
  }, [shortname, identifier, url]);

  return (
    <span
      className={`disqus-comment-count ${className}`}
      data-disqus-identifier={identifier}
      data-disqus-url={url}
    >
      {children}
    </span>
  );
};

