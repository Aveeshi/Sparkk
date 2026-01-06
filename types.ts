
export interface User {
  id: string;
  name: string;
  email: string;
  joinedGroupIds: string[];
}

export interface Group {
  id: string;
  name: string;
  description: string;
  memberCount: string;
  imageUrl: string;
  hashtags: string[];
}

export interface Post {
  id: string;
  groupId: string;
  author: string;
  timeAgo: string;
  title: string;
  content: string;
  upvotes: number;
  downvotes: number;
  commentsCount: number;
  hashtags: string[];
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
}

export interface ChatRoom {
  id: string;
  postId: string;
  postTitle: string;
  groupName: string;
  messages: Message[];
  participantIds: string[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: number;
  isRead: boolean;
  type: 'post' | 'chat';
  targetId: string; // groupId or chatRoomId
}

export type AppView = 'login' | 'groups' | 'explore' | 'chats' | 'create' | 'group-detail' | 'chat-detail' | 'notifications';

export enum CreateType {
  GROUP = 'GROUP',
  POST = 'POST'
}
