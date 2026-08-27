import React from 'react';

export interface DisqusConfig {
  url?: string;
  identifier?: string;
  title?: string;
  language?: string;
  category_id?: string;
  onNewComment?: (comment: any) => void;
}

export interface DiscussionEmbedProps {
  shortname: string;
  config: DisqusConfig;
}

export interface CommentCountProps {
  shortname: string;
  config: DisqusConfig;
  children?: React.ReactNode;
}

export interface CommentEmbedProps {
  commentId: string;
  showParentComment?: boolean;
  showMedia?: boolean;
  width?: number;
  height?: number;
}

declare module 'disqus-react' {
  export class DiscussionEmbed extends React.Component<DiscussionEmbedProps> {}
  export class CommentCount extends React.Component<CommentCountProps> {}
  export class CommentEmbed extends React.Component<CommentEmbedProps> {}
}
