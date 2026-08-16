export interface UpdateItem {
  date?: string;
  title: string;
  description: string;
  status: 'launched' | 'coming-soon';
  version?: string;
}

export const updates: UpdateItem[] = [
  {
    date: '2026-07-21',
    title: 'Amatra Launch',
    description:
      'Amatra is live with AI virtual try-on, outfit generation, fashion posts, profiles, follows, likes, comments, bookmarks, and more.',
    status: 'launched',
    version: 'v1.0.0',
  },
  {
    date: '2026-08-01',
    title: 'Better Image Rendering',
    description:
      'Improved image rendering across Amatra for faster loading, better quality, and a smoother browsing experience.',
    status: 'launched',
    version: 'v1.0.1',
  },
  {
    title: 'Messaging',
    description:
      'Connect with creators and friends directly on Amatra to share outfits, style ideas, and recommendations.',
    status: 'coming-soon',
  },
];
