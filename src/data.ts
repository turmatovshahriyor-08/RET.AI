export type Category = 'chat' | 'image' | 'coding' | 'video' | 'audio' | 'productivity';
export type Pricing = 'free' | 'freemium' | 'paid';

export interface Tool {
  name: string;
  category: Category;
  pricing: Pricing;
  desc: string;
  url: string;
  openSource?: boolean;
}

export const tools: Tool[] = [
  { name: 'ChatGPT', category: 'chat', pricing: 'freemium', desc: 'General-purpose assistant for writing, analysis and questions.', url: 'https://chatgpt.com' },
  { name: 'Claude', category: 'chat', pricing: 'freemium', desc: 'Assistant for long documents, writing, coding and research.', url: 'https://claude.ai' },
  { name: 'Perplexity', category: 'chat', pricing: 'freemium', desc: 'Answer engine that cites its web sources.', url: 'https://www.perplexity.ai' },
  { name: 'Midjourney', category: 'image', pricing: 'paid', desc: 'Text-to-image generator known for artistic output.', url: 'https://www.midjourney.com' },
  { name: 'Stable Diffusion', category: 'image', pricing: 'free', desc: 'Open image models you can run on your own computer.', url: 'https://stability.ai', openSource: true },
  { name: 'GitHub Copilot', category: 'coding', pricing: 'paid', desc: 'Code suggestions and chat inside your editor.', url: 'https://github.com/features/copilot' },
  { name: 'Cursor', category: 'coding', pricing: 'freemium', desc: 'Code editor built around AI-assisted editing.', url: 'https://cursor.com' },
  { name: 'Runway', category: 'video', pricing: 'freemium', desc: 'Generate and edit video from text or images.', url: 'https://runwayml.com' },
  { name: 'ElevenLabs', category: 'audio', pricing: 'freemium', desc: 'Realistic text-to-speech and voice cloning.', url: 'https://elevenlabs.io' },
  { name: 'Suno', category: 'audio', pricing: 'freemium', desc: 'Create songs with vocals from a text prompt.', url: 'https://suno.com' },
  { name: 'Whisper', category: 'audio', pricing: 'free', desc: 'Open speech-to-text model for transcription.', url: 'https://github.com/openai/whisper', openSource: true },
  { name: 'Notion AI', category: 'productivity', pricing: 'paid', desc: 'Summaries, drafts and Q&A across your Notion workspace.', url: 'https://www.notion.com/product/ai' },
];

export type Lang = 'en' | 'ru' | 'uz';

export const ui: Record<Lang, Record<string, string>> = {
  en: {
    title: 'Find the right AI tool', sub: 'Browse, filter and compare AI tools by what you need to get done.',
    search: 'Search tools', all: 'All', allPricing: 'Any price', visit: 'Open site', empty: 'No tools match. Clear a filter or try another search.',
    compare: 'Compare', clear: 'Clear', pick: 'Pick 2–4 tools to compare', category: 'Category', pricing: 'Pricing',
    chat: 'Chat', image: 'Image', coding: 'Coding', video: 'Video', audio: 'Audio', productivity: 'Productivity',
    free: 'Free', freemium: 'Free + paid', paid: 'Paid', count: 'tools', theme: 'Switch theme',
    reviews: 'Reviews', noReviews: 'No reviews yet. Be the first.', noRatings: 'No ratings yet', yourRating: 'Your rating', name: 'Your name (optional)', comment: 'Write a review', submit: 'Post review', update: 'Update review', remove: 'Delete', close: 'Close', anonymous: 'Guest', you: 'you', localNote: 'Reviews are saved in this browser only.', rating: 'Rating', pickStars: 'Pick a star rating', rate: 'Rate & review',
    compareNow: 'Compare', copyLink: 'Copy link', copied: 'Copied', whatItDoes: 'What it does', openSource: 'Open source', yes: 'Yes', no: 'No', topRated: 'Top rated', bestPrice: 'Best price', reviewsCount: 'reviews', removeFromCompare: 'Remove from comparison', selected: 'selected',
  },
  ru: {
    title: 'Найдите подходящий ИИ-инструмент', sub: 'Просматривайте, фильтруйте и сравнивайте ИИ-инструменты под вашу задачу.',
    search: 'Поиск инструментов', all: 'Все', allPricing: 'Любая цена', visit: 'Открыть сайт', empty: 'Ничего не найдено. Сбросьте фильтр или измените запрос.',
    compare: 'Сравнить', clear: 'Сбросить', pick: 'Выберите 2–4 инструмента для сравнения', category: 'Категория', pricing: 'Цена',
    chat: 'Чат', image: 'Изображения', coding: 'Код', video: 'Видео', audio: 'Аудио', productivity: 'Продуктивность',
    free: 'Бесплатно', freemium: 'Бесплатно + платно', paid: 'Платно', count: 'инструментов', theme: 'Сменить тему',
    reviews: 'Отзывы', noReviews: 'Отзывов пока нет. Будьте первым.', noRatings: 'Оценок пока нет', yourRating: 'Ваша оценка', name: 'Ваше имя (необязательно)', comment: 'Напишите отзыв', submit: 'Отправить отзыв', update: 'Обновить отзыв', remove: 'Удалить', close: 'Закрыть', anonymous: 'Гость', you: 'вы', localNote: 'Отзывы сохраняются только в этом браузере.', rating: 'Рейтинг', pickStars: 'Выберите оценку', rate: 'Оценить и написать отзыв',
    compareNow: 'Сравнить', copyLink: 'Копировать ссылку', copied: 'Скопировано', whatItDoes: 'Что делает', openSource: 'Открытый код', yes: 'Да', no: 'Нет', topRated: 'Лучший рейтинг', bestPrice: 'Лучшая цена', reviewsCount: 'отзывов', removeFromCompare: 'Убрать из сравнения', selected: 'выбрано',
  },
  uz: {
    title: "Mos sun'iy intellekt vositasini toping", sub: "Vazifangizga qarab AI vositalarini ko'ring, saralang va solishtiring.",
    search: 'Vositalarni qidirish', all: 'Hammasi', allPricing: 'Istalgan narx', visit: 'Saytni ochish', empty: "Hech narsa topilmadi. Filtrni tozalang yoki boshqa so'rov yozing.",
    compare: 'Solishtirish', clear: 'Tozalash', pick: "Solishtirish uchun 2–4 ta vosita tanlang", category: 'Kategoriya', pricing: 'Narx',
    chat: 'Chat', image: 'Rasm', coding: 'Dasturlash', video: 'Video', audio: 'Audio', productivity: 'Unumdorlik',
    free: 'Bepul', freemium: 'Bepul + pullik', paid: 'Pullik', count: 'ta vosita', theme: 'Mavzuni almashtirish',
    reviews: 'Sharhlar', noReviews: "Hali sharh yo'q. Birinchi bo'ling.", noRatings: "Hali baho yo'q", yourRating: 'Bahongiz', name: 'Ismingiz (ixtiyoriy)', comment: 'Sharh yozing', submit: 'Sharhni yuborish', update: 'Sharhni yangilash', remove: "O'chirish", close: 'Yopish', anonymous: 'Mehmon', you: 'siz', localNote: 'Sharhlar faqat shu brauzerda saqlanadi.', rating: 'Reyting', pickStars: 'Yulduzcha tanlang', rate: 'Baholash va sharh',
    compareNow: 'Solishtirish', copyLink: 'Havolani nusxalash', copied: 'Nusxalandi', whatItDoes: 'Nima qiladi', openSource: 'Ochiq kodli', yes: 'Ha', no: "Yo'q", topRated: 'Eng yuqori baho', bestPrice: 'Eng qulay narx', reviewsCount: 'sharh', removeFromCompare: "Solishtirishdan olib tashlash", selected: 'tanlandi',
  },
};
