import React from 'react';
import { DiscussionEmbed, CommentCount } from './DiscussionEmbed';
import { MessageSquare, MessageCircle } from 'lucide-react';

export interface ArticleConfig {
  url?: string;
  id?: string;
  title?: string;
  language?: string;
}

export interface DisqusCommentsProps {
  article?: ArticleConfig;
  shortname?: string;
}

export { CommentCount };

export const DisqusComments: React.FC<DisqusCommentsProps> = ({
  article,
  shortname = 'test-r4e4hm7vwr',
}) => {
  const currentUrl = typeof window !== 'undefined' ? window.location.href : 'https://busbuddy.sg';
  const articleUrl = article?.url || currentUrl;
  const articleId = article?.id || 'busbuddy-main-discussion';
  const articleTitle = article?.title || 'BusBuddy Singapore - Community Discussions';
  const articleLanguage = article?.language || 'zh_TW';

  return (
    <section id="disqus-discussion-section" className="mt-12 bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6 pb-4 border-b border-slate-100">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Community Discussion</h2>
            <p className="text-xs text-slate-500">Share feedback, transit tips, and bus route discussions</p>
          </div>
        </div>

        {/* Comment Count Prompt Badge */}
        <div className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-100 transition-colors">
          <MessageCircle className="w-3.5 h-3.5 text-orange-500" />
          <CommentCount
            shortname={shortname}
            config={{
              url: articleUrl,
              identifier: articleId,
              title: articleTitle,
            }}
          >
            {/* Placeholder Text */}
            Comments
          </CommentCount>
        </div>
      </div>

      <div className="disqus-wrapper min-h-[200px]">
        <DiscussionEmbed
          shortname={shortname}
          config={{
            url: articleUrl,
            identifier: articleId,
            title: articleTitle,
            language: articleLanguage,
          }}
        />
      </div>
    </section>
  );
};




