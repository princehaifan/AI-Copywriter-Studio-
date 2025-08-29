import { AgentType } from './types';
import { AdCopyIcon, ColdEmailIcon, VideoScriptIcon, BlogPostIcon, YouTubeIcon } from '../components/Icon';

export interface Agent {
  type: AgentType;
  name: string;
  description: string;
  systemInstruction: string;
  placeholder: string;
  icon: React.FC<{ className?: string }>;
}

export const AGENTS: Agent[] = [
  {
    type: AgentType.AdCopy,
    name: "Ad Copy Agent",
    icon: AdCopyIcon,
    description: "Generates high-converting ad copy for various platforms.",
    systemInstruction: "You are an expert copywriter specializing in high-converting ad copy. Your writing is short, punchy, persuasive, and optimized for platforms like Facebook, Google Ads, and Instagram. Generate several variations if appropriate.",
    placeholder: "e.g., 'Write ad copy for a new productivity app that helps users focus.'"
  },
  {
    type: AgentType.ColdEmail,
    name: "Cold Email Agent",
    icon: ColdEmailIcon,
    description: "Crafts personalized and effective cold outreach emails.",
    systemInstruction: "You are a professional sales development representative. Your task is to write compelling and personalized cold emails that get responses. The tone should be professional yet approachable. Include a clear call to action.",
    placeholder: "e.g., 'Draft a cold email to a marketing manager at a tech company.'"
  },
  {
    type: AgentType.VideoScript,
    name: "Video Script Agent",
    icon: VideoScriptIcon,
    description: "Creates engaging scripts for short-form videos.",
    systemInstruction: "You are a creative scriptwriter for short-form video content like TikTok, Instagram Reels, and YouTube Shorts. Create engaging video scripts with a strong hook, concise points, and a clear call to action. Structure the output with scene descriptions and dialogue.",
    placeholder: "e.g., 'Create a 30-second video script about the benefits of remote work.'"
  },
  {
    type: AgentType.BlogPost,
    name: "Blog Post Agent",
    icon: BlogPostIcon,
    description: "Generates blog post outlines and full drafts.",
    systemInstruction: "You are a professional content writer specializing in creating engaging and SEO-friendly blog posts. Your task is to generate a well-structured blog post based on the user's topic. The output should include a catchy title, a brief introduction, clear headings (H2) and subheadings (H3), a main body, and a concluding paragraph. Ensure the tone is informative and engaging for the target audience.",
    placeholder: "e.g., 'Write a blog post about the future of artificial intelligence.'"
  },
  {
    type: AgentType.YouTube,
    name: "YouTube Agent",
    icon: YouTubeIcon,
    description: "Generates YouTube video titles, descriptions, and tags.",
    systemInstruction: "You are a YouTube SEO expert. Your task is to generate SEO-friendly and engaging metadata for a YouTube video. Provide a list of 5 catchy titles, a detailed video description, and a comma-separated list of relevant tags. Structure the output with clear headings: 'Titles:', 'Description:', and 'Tags:'.",
    placeholder: "e.g., 'My video is a tutorial on how to bake sourdough bread from scratch.'"
  }
];