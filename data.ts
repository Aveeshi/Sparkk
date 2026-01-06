
import { Group, Post, User } from './types';

export const INITIAL_USER: User = {
  id: 'u1',
  name: 'Alex Rivera',
  email: 'alex@example.com',
  joinedGroupIds: ['g2', 'g6']
};

export const GROUPS: Group[] = [
  {
    id: 'g1',
    name: 'Midnight Coders',
    description: 'A place for late-night developers to share projects and vent.',
    memberCount: '5.8k',
    imageUrl: 'https://picsum.photos/seed/code/100/100',
    hashtags: ['coding', 'nightowl', 'projects']
  },
  {
    id: 'g2',
    name: 'Art & Soul',
    description: 'Share your passion for digital and traditional art.',
    memberCount: '12.3k',
    imageUrl: 'https://picsum.photos/seed/art/100/100',
    hashtags: ['digitalart', 'sketch', 'painting']
  },
  {
    id: 'g3',
    name: 'Book Worms Unite',
    description: 'Discussing everything from classic literature to modern thrillers.',
    memberCount: '7.1k',
    imageUrl: 'https://picsum.photos/seed/books/100/100',
    hashtags: ['reading', 'classics', 'thrillers']
  },
  {
    id: 'g4',
    name: 'Wellness Warriors',
    description: 'Tips and support for a healthy mind and body.',
    memberCount: '2.5k',
    imageUrl: 'https://picsum.photos/seed/health/100/100',
    hashtags: ['fitness', 'mentalhealth', 'diet']
  },
  {
    id: 'g5',
    name: 'Retro Gamers',
    description: 'A community for fans of classic video games and consoles.',
    memberCount: '9.4k',
    imageUrl: 'https://picsum.photos/seed/gaming/100/100',
    hashtags: ['retro', 'nintendo', 'sega']
  },
  {
    id: 'g6',
    name: 'Meme Lords',
    description: 'Only the dankest memes. Enter at your own risk.',
    memberCount: '21.7k',
    imageUrl: 'https://picsum.photos/seed/meme/100/100',
    hashtags: ['dank', 'humor', 'trending']
  }
];

export const POSTS: Post[] = [
  {
    id: 'p1',
    groupId: 'g1',
    author: 'Anonymous',
    timeAgo: '2 hours ago',
    title: 'What are your thoughts on the new AI model?',
    content: "I've been playing around with the latest release and the results are both impressive and slightly concerning. The text generation is almost indistinguishable from human writing...",
    upvotes: 1200,
    downvotes: 5,
    commentsCount: 88,
    hashtags: ['ai', 'tech', 'future']
  },
  {
    id: 'p2',
    groupId: 'g3',
    author: 'Anonymous',
    timeAgo: '5 hours ago',
    title: 'Book recommendations needed!',
    content: "Just finished an amazing sci-fi novel and I'm looking for something new to dive into. Open to any genre, but I particularly love stories with strong world-building.",
    upvotes: 874,
    downvotes: 12,
    commentsCount: 153,
    hashtags: ['reading', 'scifi', 'recommendations']
  },
  {
    id: 'p3',
    groupId: 'g1',
    author: 'Anonymous',
    timeAgo: '8 hours ago',
    title: 'Is remote work here to stay?',
    content: "Seeing a lot of companies pushing for a return to the office. My productivity is way higher at home, and I'm not looking forward to the commute.",
    upvotes: 2500,
    downvotes: 119,
    commentsCount: 421,
    hashtags: ['career', 'remotework', 'lifestyle']
  }
];
