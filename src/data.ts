export type Category = 'chat' | 'image' | 'coding' | 'video' | 'audio' | 'productivity' | 'writing' | 'research' | 'design' | 'marketing' | 'education' | 'automation' | 'data' | 'translation' | 'cybersecurity' | 'presentation' | '3d' | 'business';
export type Pricing = 'free' | 'freemium' | 'paid';

/** A paid plan, billed monthly, in USD (US list prices) */
export interface Plan { name: string; usd: number }

export interface Tool {
  name: string;
  category: Category;
  pricing: Pricing;
  desc: string;
  url: string;
  openSource?: boolean;
  /** Approximate starting monthly price of the first paid plan, in USD */
  priceUSD?: number;
  /** Paid plans that were checked against the vendor's own pricing page */
  plans?: Plan[];
  /** Month the plan prices were last checked, e.g. '2026-12' */
  priceChecked?: string;
  /** Position in the top 10 by monthly web visits worldwide (Semrush, Oct 2026) */
  topRank?: number;
  /** Share of worldwide AI chatbot web visits, percent (Similarweb, Nov 2026) */
  webShare?: number;
  /** Understands Uzbek text (quality varies) */
  uz?: boolean;
  /** Fill in only after checking yourself; the filter chip appears once any tool has the flag */
  noVpn?: boolean;
  localPay?: boolean;
}

export const fmtUsd = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

export const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const tools: Tool[] = [
  { name: 'Mistral Le Chat', category: 'chat', pricing: 'freemium', desc: 'Chat assistant from Mistral AI for writing, research and everyday tasks.', url: 'https://chat.mistral.ai/' },
  { name: 'Qwen Chat', category: 'chat', pricing: 'free', desc: 'Alibaba Qwen assistant for chat, reasoning, coding and multimodal tasks.', url: 'https://chat.qwen.ai/' },
  { name: 'Grok', category: 'chat', pricing: 'freemium', desc: 'Conversational assistant from xAI with search and reasoning features.', url: 'https://grok.com/', priceUSD: 8, plans: [{ name: 'Plus', usd: 8 }, { name: 'Premium', usd: 30 }, { name: 'Super', usd: 100 }, { name: 'Ultra', usd: 200 }], priceChecked: '2026-12', topRank: 7, webShare: 1.8 },
  { name: 'Google AI Studio', category: 'coding', pricing: 'free', desc: 'Prototype with Gemini models and build applications using the Gemini API.', url: 'https://aistudio.google.com/' },
  { name: 'Bolt.new', category: 'coding', pricing: 'freemium', desc: 'Build and preview full-stack web applications from prompts in the browser.', url: 'https://bolt.new/' },
  { name: 'Cline', category: 'coding', pricing: 'free', desc: 'Open-source coding agent that can edit files and run development tools in your editor.', url: 'https://cline.bot/', openSource: true },
  { name: 'Aider', category: 'coding', pricing: 'free', desc: 'Open-source AI pair programmer that works with your local Git repository.', url: 'https://aider.chat/', openSource: true },
  { name: 'Canva AI', category: 'image', pricing: 'freemium', desc: 'AI-powered design and image creation tools inside Canva.', url: 'https://www.canva.com/ai-image-generator/', topRank: 4, priceUSD: 18, plans: [{ name: 'Pro', usd: 18 }, { name: 'Business', usd: 25 }], priceChecked: '2026-12' },
  { name: 'Recraft', category: 'image', pricing: 'freemium', desc: 'Create and edit images, illustrations, icons and vector-style graphics.', url: 'https://www.recraft.ai/' },
  { name: 'Kling AI', category: 'video', pricing: 'freemium', desc: 'Generate and edit videos from text prompts and reference images.', url: 'https://klingai.com/' },
  { name: 'HeyGen', category: 'video', pricing: 'freemium', desc: 'Create AI avatar videos, translated videos and presenter-style content.', url: 'https://www.heygen.com/' },
  { name: 'Synthesia', category: 'video', pricing: 'freemium', desc: 'Create presenter videos with AI avatars and multilingual voiceovers.', url: 'https://www.synthesia.io/' },
  { name: 'Descript', category: 'audio', pricing: 'freemium', desc: 'Edit audio and video using text-based editing, transcription and AI tools.', url: 'https://www.descript.com/' },
  { name: 'Zapier', category: 'productivity', pricing: 'freemium', desc: 'Automate tasks between apps and connect AI-powered workflows.', url: 'https://zapier.com/' , priceUSD: 19.99 },
  { name: 'DeepL', category: 'productivity', pricing: 'freemium', desc: 'Translate text and documents and improve writing with AI assistance.', url: 'https://www.deepl.com/translator', topRank: 8, priceUSD: 8.74, plans: [{ name: 'Individual (yearly)', usd: 8.74 }, { name: 'Team (yearly)', usd: 28.74 }, { name: 'Business (yearly)', usd: 57.49 }], priceChecked: '2026-12' },

  { name: 'ChatGPT', category: 'chat', pricing: 'freemium', desc: 'General-purpose assistant for writing, analysis and questions.', url: 'https://chatgpt.com', uz: true, priceUSD: 20, plans: [{ name: 'Plus', usd: 20 }, { name: 'Pro 100', usd: 100 }, { name: 'Pro 200', usd: 200 }, { name: 'Pro 500', usd: 500 }], priceChecked: '2026-12', topRank: 1, webShare: 55.6 },
  { name: 'Claude', category: 'chat', pricing: 'freemium', desc: 'Assistant for long documents, writing, coding and research.', url: 'https://claude.ai', uz: true, priceUSD: 20, plans: [{ name: 'Pro', usd: 20 }, { name: 'Max', usd: 100 }, { name: 'Ultra', usd: 200 }], priceChecked: '2026-12', topRank: 3, webShare: 13.2 },
  { name: 'Gemini', category: 'chat', pricing: 'freemium', desc: 'Google\'s assistant, connected to Search, Docs and Gmail.', url: 'https://gemini.google.com', uz: true, priceUSD: 4.99, plans: [{ name: 'AI Plus', usd: 4.99 }, { name: 'AI Pro', usd: 19.99 }, { name: 'AI Ultra', usd: 99.99 }, { name: 'Ultra 20x', usd: 199.99 }], priceChecked: '2026-12', topRank: 2, webShare: 23.6 },
  { name: 'Microsoft Copilot', category: 'chat', pricing: 'freemium', desc: 'Assistant built into Windows, Edge and Microsoft 365.', url: 'https://copilot.microsoft.com', uz: true },
  { name: 'Perplexity', category: 'chat', pricing: 'freemium', desc: 'Answer engine that cites its web sources.', url: 'https://www.perplexity.ai', priceUSD: 20, plans: [{ name: 'Pro', usd: 20 }, { name: 'Max', usd: 200 }], priceChecked: '2026-12', topRank: 10 },
  { name: 'DeepSeek', category: 'chat', pricing: 'free', desc: 'Chat assistant with openly released model weights.', url: 'https://www.deepseek.com', openSource: true, topRank: 5, webShare: 3.3 },
  { name: 'Midjourney', category: 'image', pricing: 'paid', desc: 'Text-to-image generator known for artistic output.', url: 'https://www.midjourney.com', priceUSD: 10, plans: [{ name: 'Basic', usd: 10 }, { name: 'Standard', usd: 30 }, { name: 'Pro', usd: 60 }, { name: 'Mega', usd: 120 }], priceChecked: '2026-12' },
  { name: 'Stable Diffusion', category: 'image', pricing: 'free', desc: 'Open image models you can run on your own computer.', url: 'https://stability.ai', openSource: true },
  { name: 'Adobe Firefly', category: 'image', pricing: 'freemium', desc: 'Image generation and editing inside Adobe\'s creative apps.', url: 'https://firefly.adobe.com' },
  { name: 'Ideogram', category: 'image', pricing: 'freemium', desc: 'Image generator that handles text inside pictures well.', url: 'https://ideogram.ai' },
  { name: 'Leonardo.Ai', category: 'image', pricing: 'freemium', desc: 'Image generation with style controls for game and product art.', url: 'https://leonardo.ai' },
  { name: 'GitHub Copilot', category: 'coding', pricing: 'freemium', desc: 'Code suggestions and chat inside your editor.', url: 'https://github.com/features/copilot', priceUSD: 10, plans: [{ name: 'Pro', usd: 10 }, { name: 'Pro+', usd: 39 }, { name: 'Max', usd: 100 }], priceChecked: '2026-12' },
  { name: 'Cursor', category: 'coding', pricing: 'freemium', desc: 'Code editor built around AI-assisted editing.', url: 'https://cursor.com', priceUSD: 20, plans: [{ name: 'Pro', usd: 20 }, { name: 'Pro+', usd: 60 }, { name: 'Ultra', usd: 200 }], priceChecked: '2026-12' },
  { name: 'Replit', category: 'coding', pricing: 'freemium', desc: 'Build and host apps from a prompt in the browser.', url: 'https://replit.com' },
  { name: 'v0', category: 'coding', pricing: 'freemium', desc: 'Generate web interface code from a text description.', url: 'https://v0.app' },
  { name: 'Windsurf', category: 'coding', pricing: 'freemium', desc: 'AI code editor with an agent that edits many files.', url: 'https://windsurf.com' },
  { name: 'Runway', category: 'video', pricing: 'freemium', desc: 'Generate and edit video from text or images.', url: 'https://runwayml.com', priceUSD: 15 },
  { name: 'Sora', category: 'video', pricing: 'paid', desc: 'OpenAI\'s text-to-video generator.', url: 'https://sora.com' },
  { name: 'Pika', category: 'video', pricing: 'freemium', desc: 'Short video clips and effects from text or images.', url: 'https://pika.art' },
  { name: 'Luma Dream Machine', category: 'video', pricing: 'freemium', desc: 'Video generation from prompts and reference images.', url: 'https://lumalabs.ai/dream-machine' },
  { name: 'ElevenLabs', category: 'audio', pricing: 'freemium', desc: 'Realistic text-to-speech and voice cloning.', url: 'https://elevenlabs.io', priceUSD: 5 },
  { name: 'Suno', category: 'audio', pricing: 'freemium', desc: 'Create songs with vocals from a text prompt.', url: 'https://suno.com', priceUSD: 10 },
  { name: 'Whisper', category: 'audio', pricing: 'free', desc: 'Open speech-to-text model for transcription.', url: 'https://github.com/openai/whisper', openSource: true },
  { name: 'Otter.ai', category: 'audio', pricing: 'freemium', desc: 'Meeting recordings with transcripts and summaries.', url: 'https://otter.ai' },
  { name: 'Notion AI', category: 'productivity', pricing: 'paid', desc: 'Summaries, drafts and Q&A across your Notion workspace.', url: 'https://www.notion.com/product/ai' },
  { name: 'Grammarly', category: 'productivity', pricing: 'freemium', desc: 'Writing corrections and tone suggestions as you type.', url: 'https://www.grammarly.com' },
  { name: 'Gamma', category: 'productivity', pricing: 'freemium', desc: 'Turn an outline into a presentation or web page.', url: 'https://gamma.app' },
  { name: 'NotebookLM', category: 'productivity', pricing: 'freemium', desc: 'Ask questions about your own documents with cited answers.', url: 'https://notebooklm.google' },
  { name: "Poe", category: 'chat', pricing: 'freemium', desc: "Chat with many AI models and custom bots in one place.", url: "https://poe.com/" },
  { name: "Meta AI", category: 'chat', pricing: 'free', desc: "Meta's AI assistant for questions, image creation and everyday help.", url: "https://www.meta.ai/" },
  { name: "HuggingChat", category: 'chat', pricing: 'free', desc: "Chat interface for trying open-source language models.", url: "https://huggingface.co/chat/" },
  { name: "FLUX", category: 'image', pricing: 'freemium', desc: "Image generation models from Black Forest Labs.", url: "https://bfl.ai/" },
  { name: "Krea AI", category: 'image', pricing: 'freemium', desc: "Create and enhance images and videos with generative AI.", url: "https://www.krea.ai/" },
  { name: "Photoroom", category: 'image', pricing: 'freemium', desc: "AI photo editor for product images and background removal.", url: "https://www.photoroom.com/" },
  { name: "Lovable", category: 'coding', pricing: 'freemium', desc: "Build full-stack web apps by describing what you want.", url: "https://lovable.dev/" },
  { name: "Continue", category: 'coding', pricing: 'free', desc: "Open-source AI code assistant for IDEs and local models.", url: "https://www.continue.dev/" },
  { name: "Tabnine", category: 'coding', pricing: 'freemium', desc: "AI code completion and assistance for software teams.", url: "https://www.tabnine.com/" },
  { name: "Google Veo", category: 'video', pricing: 'freemium', desc: "Google's generative video model for creating clips from prompts.", url: "https://deepmind.google/models/veo/" },
  { name: "Opus Clip", category: 'video', pricing: 'freemium', desc: "Turn long videos into short clips for social media.", url: "https://www.opus.pro/" },
  { name: "CapCut", category: 'video', pricing: 'freemium', desc: "Video editor with AI-powered editing, captions and effects.", url: "https://www.capcut.com/", topRank: 9, priceUSD: 9.99, plans: [{ name: 'Standard', usd: 9.99 }, { name: 'Pro', usd: 19.99 }, { name: 'Ultra', usd: 79 }], priceChecked: '2026-12' },
  { name: "Murf AI", category: 'audio', pricing: 'freemium', desc: "Generate studio-style voiceovers from text.", url: "https://murf.ai/" },
  { name: "Adobe Podcast", category: 'audio', pricing: 'freemium', desc: "Enhance speech recordings and clean up podcast audio.", url: "https://podcast.adobe.com/" },
  { name: "Udio", category: 'audio', pricing: 'freemium', desc: "Generate music from text prompts and creative ideas.", url: "https://www.udio.com/" },
  { name: "Jasper", category: 'writing', pricing: 'paid', desc: "AI writing platform for marketing content and brand workflows.", url: "https://www.jasper.ai/" },
  { name: "QuillBot", category: 'writing', pricing: 'freemium', desc: "Paraphrase, summarize and improve written text.", url: "https://quillbot.com/" },
  { name: "DeepL Write", category: 'writing', pricing: 'freemium', desc: "Improve clarity, grammar and tone in written content.", url: "https://www.deepl.com/write" },
  { name: "Elicit", category: 'research', pricing: 'freemium', desc: "Find and summarize academic papers with AI.", url: "https://elicit.com/" },
  { name: "Consensus", category: 'research', pricing: 'freemium', desc: "Research search engine that answers from scientific papers.", url: "https://consensus.app/" },
  { name: "Scite", category: 'research', pricing: 'freemium', desc: "Explore how scientific papers are cited and supported.", url: "https://scite.ai/" },
  { name: "Figma AI", category: 'design', pricing: 'freemium', desc: "AI features for interface design and collaborative product work.", url: "https://www.figma.com/" },
  { name: "Napkin AI", category: 'design', pricing: 'freemium', desc: "Turn written ideas into diagrams and visual explanations.", url: "https://www.napkin.ai/" },
  { name: "Semrush", category: 'marketing', pricing: 'freemium', desc: "SEO and digital marketing platform with AI-powered features.", url: "https://www.semrush.com/" },
  { name: "Surfer SEO", category: 'marketing', pricing: 'paid', desc: "Optimize website content for search engines using data.", url: "https://surferseo.com/" },
  { name: "Khanmigo", category: 'education', pricing: 'freemium', desc: "AI learning assistant for guided study and practice.", url: "https://www.khanacademy.org/khan-labs" },
  { name: "Quizlet", category: 'education', pricing: 'freemium', desc: "Study tools with AI-assisted flashcards and practice tests.", url: "https://quizlet.com/" },
  { name: "n8n", category: 'automation', pricing: 'freemium', desc: "Workflow automation platform with AI agent integrations.", url: "https://n8n.io/" },
  { name: "Make", category: 'automation', pricing: 'freemium', desc: "Visual automation builder connecting apps and AI services.", url: "https://www.make.com/" },
  { name: "Julius AI", category: 'data', pricing: 'freemium', desc: "Analyze spreadsheets and datasets by asking questions in natural language.", url: "https://julius.ai/" },
  { name: "Reverso", category: 'translation', pricing: 'freemium', desc: "Translate text and explore examples in context.", url: "https://www.reverso.net/" },
  { name: "Snyk", category: 'cybersecurity', pricing: 'freemium', desc: "Find and fix vulnerabilities in code and dependencies.", url: "https://snyk.io/" },
  { name: "Microsoft Security Copilot", category: 'cybersecurity', pricing: 'paid', desc: "AI assistant for security teams to investigate and respond to threats.", url: "https://www.microsoft.com/en-us/security/business/ai-machine-learning/microsoft-security-copilot" },
  { name: "Beautiful.ai", category: 'presentation', pricing: 'freemium', desc: "Create polished presentations with AI-assisted slide design.", url: "https://www.beautiful.ai/" },
  { name: "Tome", category: 'presentation', pricing: 'freemium', desc: "Create story-driven presentations and visual documents.", url: "https://tome.app/" },
  { name: "Meshy", category: '3d', pricing: 'freemium', desc: "Generate 3D assets from text and images.", url: "https://www.meshy.ai/" },
  { name: "Tripo AI", category: '3d', pricing: 'freemium', desc: "Create 3D models from text or reference images.", url: "https://www.tripo3d.ai/" },
  { name: "HubSpot AI", category: 'business', pricing: 'freemium', desc: "AI features for customer management, sales and marketing.", url: "https://www.hubspot.com/products/artificial-intelligence" },
  { name: "Character.AI", category: "chat", pricing: "freemium", desc: "Chat with customizable AI characters for role-play, practice and entertainment.", url: "https://character.ai", topRank: 6, priceUSD: 9.99, plans: [{ name: 'c.ai+', usd: 9.99 }], priceChecked: '2026-12' },
  { name: "Kimi", category: "chat", pricing: "freemium", desc: "Moonshot AI assistant known for long-document reading and reasoning.", url: "https://www.kimi.com" },
  { name: "You.com", category: "chat", pricing: "freemium", desc: "AI search and assistant that combines web results with several models.", url: "https://you.com" },
  { name: "OpenAI Codex", category: "coding", pricing: "freemium", desc: "OpenAI's coding agent that writes, tests and reviews code from your prompts.", url: "https://openai.com/codex" },
  { name: "Claude Code", category: "coding", pricing: "paid", desc: "Anthropic's coding agent that works in your terminal and codebase.", url: "https://claude.com/product/claude-code" },
  { name: "Gemini CLI", category: "coding", pricing: "free", desc: "Open-source command-line agent that brings Gemini into your terminal.", url: "https://github.com/google-gemini/gemini-cli", openSource: true },
  { name: "Amazon Q Developer", category: "coding", pricing: "freemium", desc: "AWS assistant for coding, debugging and cloud development tasks.", url: "https://aws.amazon.com/q/developer/" },
  { name: "JetBrains AI Assistant", category: "coding", pricing: "freemium", desc: "AI chat, completion and refactoring built into JetBrains IDEs.", url: "https://www.jetbrains.com/ai/" },
  { name: "Devin", category: "coding", pricing: "paid", desc: "Autonomous software engineer agent that takes on whole development tasks.", url: "https://devin.ai" },
  { name: "Playground", category: "image", pricing: "freemium", desc: "Browser-based image creation and editing with AI.", url: "https://playground.com" },
  { name: "Clipdrop", category: "image", pricing: "freemium", desc: "Quick AI photo tools: background removal, upscaling and cleanup.", url: "https://clipdrop.co" },
  { name: "Magnific", category: "image", pricing: "paid", desc: "AI image upscaler and enhancer that adds realistic detail.", url: "https://magnific.ai" },
  { name: "Topaz Labs", category: "image", pricing: "paid", desc: "Desktop AI tools for sharpening, denoising and upscaling photos and video.", url: "https://www.topazlabs.com" },
  { name: "Hailuo AI", category: "video", pricing: "freemium", desc: "MiniMax video generator that turns text and images into short clips.", url: "https://hailuoai.video" },
  { name: "Invideo AI", category: "video", pricing: "freemium", desc: "Create full videos with script, voiceover and footage from one prompt.", url: "https://invideo.io" },
  { name: "D-ID", category: "video", pricing: "freemium", desc: "Talking-avatar videos made from a photo and a script.", url: "https://www.d-id.com" },
  { name: "Fireflies.ai", category: "audio", pricing: "freemium", desc: "Meeting notetaker that records, transcribes and summarizes calls.", url: "https://fireflies.ai" },
  { name: "Speechify", category: "audio", pricing: "freemium", desc: "Text-to-speech app that reads documents and web pages aloud.", url: "https://speechify.com" },
  { name: "Moises", category: "audio", pricing: "freemium", desc: "Separates vocals and instruments from songs for practice and remixing.", url: "https://moises.ai" },
  { name: "LanguageTool", category: "writing", pricing: "freemium", desc: "Grammar, spelling and style checker supporting many languages.", url: "https://languagetool.org" },
  { name: "Wordtune", category: "writing", pricing: "freemium", desc: "Rewrites sentences to sound clearer, shorter or more formal.", url: "https://www.wordtune.com" },
  { name: "SciSpace", category: "research", pricing: "freemium", desc: "Search papers and ask questions about research PDFs.", url: "https://scispace.com" },
  { name: "Semantic Scholar", category: "research", pricing: "free", desc: "Free academic search engine with AI-generated paper summaries.", url: "https://www.semanticscholar.org" },
  { name: "Fathom", category: "productivity", pricing: "freemium", desc: "AI notetaker that records meetings and writes summaries with action items.", url: "https://fathom.video" },
  { name: "Reclaim.ai", category: "productivity", pricing: "freemium", desc: "Smart calendar assistant that schedules tasks and habits around meetings.", url: "https://reclaim.ai" },
  { name: "Google Translate", category: "translation", pricing: "free", desc: "Free translation of text, speech, images and web pages.", url: "https://translate.google.com" },
  { name: "Immersive Translate", category: "translation", pricing: "freemium", desc: "Browser extension for side-by-side bilingual page translation.", url: "https://immersivetranslate.com" },
  { name: "PentestGPT", category: "cybersecurity", pricing: "free", desc: "Open-source assistant that guides penetration-testing steps.", url: "https://github.com/GreyDGL/PentestGPT", openSource: true },
  { name: "CrowdStrike Charlotte AI", category: "cybersecurity", pricing: "paid", desc: "Generative AI analyst built into the CrowdStrike security platform.", url: "https://www.crowdstrike.com/" },
  { name: "Pitch", category: "presentation", pricing: "freemium", desc: "Collaborative presentation tool with AI slide generation.", url: "https://pitch.com" },
  { name: "Google Stitch", category: "design", pricing: "free", desc: "Google Labs tool that turns prompts and sketches into app interface designs.", url: "https://stitch.withgoogle.com" },
  { name: "Framer", category: "design", pricing: "freemium", desc: "Website builder with AI page generation and publishing.", url: "https://www.framer.com" },
  { name: "Lindy", category: "automation", pricing: "freemium", desc: "Build AI agents that handle email, scheduling and routine workflows.", url: "https://www.lindy.ai" },
  { name: "Activepieces", category: "automation", pricing: "freemium", desc: "Open-source automation platform with an AI-friendly workflow builder.", url: "https://www.activepieces.com", openSource: true },
  { name: "Hex", category: "data", pricing: "freemium", desc: "Collaborative data notebooks with AI help for SQL and analysis.", url: "https://hex.tech" },
  { name: "Intercom Fin", category: "business", pricing: "paid", desc: "AI customer-support agent that resolves questions in chat and email.", url: "https://www.intercom.com/fin" },
  { name: "Glean", category: "business", pricing: "paid", desc: "Work search and assistant across a company's apps and documents.", url: "https://www.glean.com" },
  { name: "Duolingo Max", category: "education", pricing: "paid", desc: "Duolingo's premium tier with AI conversation practice and explanations.", url: "https://www.duolingo.com" },
  { name: "Photomath", category: "education", pricing: "freemium", desc: "Scan a math problem and get step-by-step explanations.", url: "https://photomath.com" },
];

export type Lang = 'en' | 'ru' | 'uz';

export const ui: Record<Lang, Record<string, string>> = {
  en: {
    title: 'Find the right AI tool', sub: 'Browse, filter and compare AI tools by what you need to get done.',
    search: 'Search tools', all: 'All', allPricing: 'Any price', visit: 'Open site', empty: 'No tools match. Clear a filter or try another search.',
    compare: 'Compare', clear: 'Clear', pick: 'Pick 2–4 tools to compare', category: 'Category', pricing: 'Pricing',
    chat: 'Chat', image: 'Image', coding: 'Coding', video: 'Video', audio: 'Audio', productivity: 'Productivity', moreCategories: 'More', lessCategories: 'Less',
    writing: "Writing", research: "Research", design: "Design", marketing: "Marketing", education: "Education", automation: "Automation", data: "Data analysis", translation: "Translation", cybersecurity: "Cybersecurity", presentation: "Presentations", '3d': "3D", business: "Business",
    free: 'Free', freemium: 'Free + paid', paid: 'Paid', count: 'tools', theme: 'Switch theme', profileMenu: 'Profile menu', guest: 'Guest', notSignedIn: 'Not signed in', language: 'Language', appearance: 'Appearance', lightMode: 'Light', darkMode: 'Dark',
    reviews: 'Reviews', noReviews: 'No reviews yet. Be the first.', noRatings: 'No ratings yet', yourRating: 'Your rating', name: 'Your name (optional)', comment: 'Write a review', submit: 'Post review', update: 'Update review', remove: 'Delete', close: 'Close', anonymous: 'Guest', you: 'you', localNote: 'Reviews are saved in this browser only.', sharedNote: 'Reviews are shared with other visitors.', loadingReviews: 'Loading shared reviews…', saveFailed: 'Could not save your review. Please try again.', deleteFailed: 'Could not delete your review. Please try again.', rating: 'Rating', pickStars: 'Pick a star rating', rate: 'Rate & review',
    compareNow: 'Compare', copyLink: 'Copy link', copied: 'Copied', whatItDoes: 'What it does', openSource: 'Open source', yes: 'Yes', no: 'No', topRated: 'Top rated', bestPrice: 'Best price', reviewsCount: 'reviews', removeFromCompare: 'Remove from comparison', selected: 'selected',
    sort: 'Sort', sortDefault: 'Featured', sortRating: 'Top rated', sortName: 'Name A–Z', sortPrice: 'Price', favorites: 'Favorites', saveFav: 'Save to favorites', unsave: 'Remove from favorites', uz: 'Understands Uzbek', noVpn: 'Works without VPN', localPay: 'Local payment', findMine: 'Which tool fits me?', wizBudget: 'Your budget', wizFree: 'Free only', wizPaid: 'Paid plans are fine', wizUz: 'Do you need Uzbek language?', wizYes: 'Yes', wizNo: 'Not needed', wizGoal: 'What do you want to do?', wizResults: 'Suggested for you', wizNone: 'No match. Try another goal or budget.', restart: 'Start over', suggest: 'Suggest a tool', priceNote: 'Prices are approximate starting monthly plans and change often. Check each site before paying.', from: 'from', perMonth: '/mo', cur: 'UZS', shareTg: 'Telegram', startPrice: 'Starting price', none: '–', github: 'Source on GitHub', loginGoogle: 'Continue with Google', logout: 'Sign out', loginBusy: 'Please wait…', loginUnavailable: 'Google login needs Supabase setup', authError: 'Could not sign in. Please try again.',
    clearSearch: 'Clear search',
    topAI: 'Top AI', plans: 'Plans & prices', priceChecked: 'Prices checked Dec 2026 (USD, US list prices)', priceApprox: 'approx.',
    spotlight: 'Top AI spotlight', pauseRotation: 'Pause rotation', playRotation: 'Resume rotation',
    toTop: 'Back to top',
   
    trending: 'Trending AI', trendingHint: 'Places 1–10 by RETint visitors’ reviews: average rating, weighted by the number of reviews.', trendingNone: 'No reviews yet. Rate a tool and it will appear here.', trendingLocal: 'Shared reviews are not connected, so only reviews saved on this device count.', trendingPlaces: 'places filled', showMore: 'Show more', topHint: 'Top 10 most visited AI tools worldwide (Semrush, Oct 2026). Chatbot shares: Similarweb, Nov 2026.', webShare: 'of worldwide AI chatbot web visits',
  },
  ru: {
    title: 'Найдите подходящий ИИ-инструмент', sub: 'Просматривайте, фильтруйте и сравнивайте ИИ-инструменты под вашу задачу.',
    search: 'Поиск инструментов', all: 'Все', allPricing: 'Любая цена', visit: 'Открыть сайт', empty: 'Ничего не найдено. Сбросьте фильтр или измените запрос.',
    compare: 'Сравнить', clear: 'Сбросить', pick: 'Выберите 2–4 инструмента для сравнения', category: 'Категория', pricing: 'Цена',
    chat: 'Чат', image: 'Изображения', coding: 'Код', video: 'Видео', audio: 'Аудио', productivity: 'Продуктивность', moreCategories: 'Ещё', lessCategories: 'Свернуть',
    writing: "Письмо", research: "Исследования", design: "Дизайн", marketing: "Маркетинг", education: "Обучение", automation: "Автоматизация", data: "Анализ данных", translation: "Перевод", cybersecurity: "Кибербезопасность", presentation: "Презентации", '3d': "3D", business: "Бизнес",
    free: 'Бесплатно', freemium: 'Бесплатно + платно', paid: 'Платно', count: 'инструментов', theme: 'Сменить тему', profileMenu: 'Меню профиля', guest: 'Гость', notSignedIn: 'Не выполнен вход', language: 'Язык', appearance: 'Внешний вид', lightMode: 'Светлая', darkMode: 'Тёмная',
    reviews: 'Отзывы', noReviews: 'Отзывов пока нет. Будьте первым.', noRatings: 'Оценок пока нет', yourRating: 'Ваша оценка', name: 'Ваше имя (необязательно)', comment: 'Напишите отзыв', submit: 'Отправить отзыв', update: 'Обновить отзыв', remove: 'Удалить', close: 'Закрыть', anonymous: 'Гость', you: 'вы', localNote: 'Отзывы сохраняются только в этом браузере.', sharedNote: 'Отзывы доступны другим посетителям.', loadingReviews: 'Загрузка общих отзывов…', saveFailed: 'Не удалось сохранить отзыв. Попробуйте ещё раз.', deleteFailed: 'Не удалось удалить отзыв. Попробуйте ещё раз.', rating: 'Рейтинг', pickStars: 'Выберите оценку', rate: 'Оценить и написать отзыв',
    compareNow: 'Сравнить', copyLink: 'Копировать ссылку', copied: 'Скопировано', whatItDoes: 'Что делает', openSource: 'Открытый код', yes: 'Да', no: 'Нет', topRated: 'Лучший рейтинг', bestPrice: 'Лучшая цена', reviewsCount: 'отзывов', removeFromCompare: 'Убрать из сравнения', selected: 'выбрано',
    sort: 'Сортировка', sortDefault: 'Рекомендуемые', sortRating: 'По рейтингу', sortName: 'По названию', sortPrice: 'По цене', favorites: 'Избранное', saveFav: 'В избранное', unsave: 'Убрать из избранного', uz: 'Понимает узбекский', noVpn: 'Работает без VPN', localPay: 'Местная оплата', findMine: 'Что мне подойдёт?', wizBudget: 'Ваш бюджет', wizFree: 'Только бесплатные', wizPaid: 'Платные тоже подойдут', wizUz: 'Нужен узбекский язык?', wizYes: 'Да', wizNo: 'Не нужен', wizGoal: 'Что вы хотите сделать?', wizResults: 'Рекомендуем вам', wizNone: 'Ничего не найдено. Измените цель или бюджет.', restart: 'Заново', suggest: 'Предложить инструмент', priceNote: 'Цены приблизительные (старт в месяц) и часто меняются. Проверяйте на сайте.', from: 'от', perMonth: '/мес', cur: 'сум', shareTg: 'Telegram', startPrice: 'Цена от', none: '–', github: 'Исходный код на GitHub', loginGoogle: 'Войти через Google', logout: 'Выйти', loginBusy: 'Подождите…', loginUnavailable: 'Для входа через Google настройте Supabase', authError: 'Не удалось войти. Попробуйте ещё раз.',
    clearSearch: 'Очистить поиск',
    topAI: 'Топ ИИ', plans: 'Тарифы и цены', priceChecked: 'Цены проверены в дек. 2026 (USD, цены для США)', priceApprox: 'прибл.',
    spotlight: 'Витрина топ ИИ', pauseRotation: 'Остановить смену', playRotation: 'Продолжить смену',
    toTop: 'Наверх',
   
    trending: 'Тренды ИИ', trendingHint: 'Места 1–10 по отзывам посетителей RETint: средняя оценка с учётом количества отзывов.', trendingNone: 'Отзывов пока нет. Оцените инструмент, и он появится здесь.', trendingLocal: 'Общие отзывы не подключены, поэтому учитываются только отзывы, сохранённые на этом устройстве.', trendingPlaces: 'мест заполнено', showMore: 'Показать ещё', topHint: 'Топ-10 самых посещаемых ИИ-инструментов в мире (Semrush, окт. 2026). Доли чат-ботов: Similarweb, нояб. 2026.', webShare: 'мировых визитов на ИИ-чат-боты',
  },
  uz: {
    title: "Mos sun'iy intellekt vositasini toping", sub: "Vazifangizga qarab AI vositalarini ko'ring, saralang va solishtiring.",
    search: 'Vositalarni qidirish', all: 'Hammasi', allPricing: 'Istalgan narx', visit: 'Saytni ochish', empty: "Hech narsa topilmadi. Filtrni tozalang yoki boshqa so'rov yozing.",
    compare: 'Solishtirish', clear: 'Tozalash', pick: "Solishtirish uchun 2–4 ta vosita tanlang", category: 'Kategoriya', pricing: 'Narx',
    chat: 'Chat', image: 'Rasm', coding: 'Dasturlash', video: 'Video', audio: 'Audio', productivity: 'Unumdorlik', moreCategories: 'Yana', lessCategories: 'Yopish',
    writing: "Yozish", research: "Tadqiqot", design: "Dizayn", marketing: "Marketing", education: "Ta’lim", automation: "Avtomatlashtirish", data: "Ma’lumotlar tahlili", translation: "Tarjima", cybersecurity: "Kiberxavfsizlik", presentation: "Taqdimotlar", '3d': "3D", business: "Biznes",
    free: 'Bepul', freemium: 'Bepul + pullik', paid: 'Pullik', count: 'ta vosita', theme: 'Mavzuni almashtirish', profileMenu: 'Profil menyusi', guest: 'Mehmon', notSignedIn: 'Hisobga kirmagansiz', language: 'Til', appearance: 'Ko‘rinish', lightMode: 'Yorug‘', darkMode: 'Qorong‘i',
    reviews: 'Sharhlar', noReviews: "Hali sharh yo'q. Birinchi bo'ling.", noRatings: "Hali baho yo'q", yourRating: 'Bahongiz', name: 'Ismingiz (ixtiyoriy)', comment: 'Sharh yozing', submit: 'Sharhni yuborish', update: 'Sharhni yangilash', remove: "O'chirish", close: 'Yopish', anonymous: 'Mehmon', you: 'siz', localNote: 'Sharhlar faqat shu brauzerda saqlanadi.', sharedNote: 'Sharhlar boshqa tashrif buyuruvchilarga ham ko‘rinadi.', loadingReviews: 'Umumiy sharhlar yuklanmoqda…', saveFailed: 'Sharhni saqlab bo‘lmadi. Qayta urinib ko‘ring.', deleteFailed: 'Sharhni o‘chirib bo‘lmadi. Qayta urinib ko‘ring.', rating: 'Reyting', pickStars: 'Yulduzcha tanlang', rate: 'Baholash va sharh',
    compareNow: 'Solishtirish', copyLink: 'Havolani nusxalash', copied: 'Nusxalandi', whatItDoes: 'Nima qiladi', openSource: 'Ochiq kodli', yes: 'Ha', no: "Yo'q", topRated: 'Eng yuqori baho', bestPrice: 'Eng qulay narx', reviewsCount: 'sharh', removeFromCompare: "Solishtirishdan olib tashlash", selected: 'tanlandi',
    sort: 'Saralash', sortDefault: 'Tavsiya etilgan', sortRating: 'Reyting bo\'yicha', sortName: 'Nom bo\'yicha', sortPrice: 'Narx bo\'yicha', favorites: 'Sevimlilar', saveFav: 'Sevimlilarga qo\'shish', unsave: 'Sevimlilardan olib tashlash', uz: 'O\'zbekchani tushunadi', noVpn: 'VPN\'siz ishlaydi', localPay: 'Mahalliy to\'lov', findMine: 'Menga qaysi biri mos?', wizBudget: 'Byudjetingiz', wizFree: 'Faqat bepul', wizPaid: 'Pullik ham bo\'ladi', wizUz: 'O\'zbek tili kerakmi?', wizYes: 'Ha', wizNo: 'Shart emas', wizGoal: 'Nima qilmoqchisiz?', wizResults: 'Sizga tavsiya', wizNone: 'Topilmadi. Boshqa maqsad yoki byudjet tanlang.', restart: 'Qaytadan', suggest: 'Vosita taklif qilish', priceNote: 'Narxlar taxminiy (oylik boshlang\'ich tarif) va tez-tez o\'zgaradi. To\'lashdan oldin saytdan tekshiring.', from: 'dan', perMonth: '/oy', cur: 'so\'m', shareTg: 'Telegram', startPrice: 'Boshlang\'ich narx', none: '–', github: 'GitHub\'dagi kod', loginGoogle: 'Google orqali kirish', logout: 'Chiqish', loginBusy: 'Kuting…', loginUnavailable: 'Google orqali kirish uchun Supabase sozlanishi kerak', authError: 'Kirish amalga oshmadi. Qayta urinib ko‘ring.',
    clearSearch: 'Qidiruvni tozalash',
    topAI: 'Top AI', plans: 'Tariflar va narxlar', priceChecked: "Narxlar 2026-dekabrda tekshirilgan (USD, AQSH narxlari)", priceApprox: 'taxminiy',
    spotlight: 'Top AI vitrinasi', pauseRotation: "Almashishni to'xtatish", playRotation: 'Almashishni davom ettirish',
    toTop: 'Tepaga qaytish',
   
    trending: 'Trending AI', trendingHint: "RETint tashrifchilari sharhlari bo'yicha 1–10 o'rinlar: o'rtacha baho, sharhlar soniga ko'ra hisoblanadi.", trendingNone: "Hali sharh yo'q. Biror vositani baholang, u shu yerda paydo bo'ladi.", trendingLocal: "Umumiy sharhlar ulanmagan, shuning uchun faqat shu qurilmada saqlangan sharhlar hisoblanadi.", trendingPlaces: "o'rin to'ldirilgan", showMore: "Ko'proq ko'rsatish", topHint: "Dunyo bo'yicha eng ko'p tashrif buyurilgan 10 ta AI vosita (Semrush, 2026-oktyabr). Chatbotlar ulushi: Similarweb, 2026-noyabr.", webShare: "dunyo AI chatbot veb-tashriflaridan",
  },
};
