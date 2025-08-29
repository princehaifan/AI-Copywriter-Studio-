
export enum AgentType {
  AdCopy = 'Ad Copy',
  ColdEmail = 'Cold Email',
  VideoScript = 'Video Script',
  BlogPost = 'Blog Post',
  YouTube = 'YouTube',
}

export enum MessageAuthor {
  User = 'user',
  AI = 'ai',
}

export interface ChatMessage {
  author: MessageAuthor;
  content: string;
}