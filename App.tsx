
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Users, 
  Plus, 
  Compass, 
  MessageCircle, 
  ArrowBigUp, 
  ArrowBigDown, 
  Search, 
  Bell, 
  LayoutGrid, 
  ArrowLeft,
  X,
  Send,
  LogOut,
  CheckCircle2,
  Clock,
  User as UserIcon
} from 'lucide-react';
import { AppView, User, Group, Post, ChatRoom, Message, CreateType, Notification } from './types';
import { INITIAL_USER, GROUPS, POSTS } from './data';

// --- Local Storage Database Constants ---
const DB_KEYS = {
  USERS_DB: 'circleup_users_v3',
  SESSION_USER_ID: 'circleup_sid_v3',
  GROUPS: 'circleup_groups_v3',
  POSTS: 'circleup_posts_v3',
  CHATS: 'circleup_chats_v3',
  NOTIFICATIONS: 'circleup_notifications_v3'
};

// --- Theme Constants ---
const COLORS = {
  bg: 'bg-[#0b0e14]',
  card: 'bg-[#161b22]',
  cardHover: 'hover:bg-[#1c2128]',
  accent: 'bg-[#5865f2]',
  accentHover: 'hover:bg-[#4752c4]',
  textMuted: 'text-[#8b949e]',
  border: 'border-[#30363d]'
};

const App: React.FC = () => {
  // --- Database Initialization ---
  
  const [usersDb, setUsersDb] = useState<User[]>(() => {
    const saved = localStorage.getItem(DB_KEYS.USERS_DB);
    return saved ? JSON.parse(saved) : [INITIAL_USER];
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const sessionId = localStorage.getItem(DB_KEYS.SESSION_USER_ID);
    if (!sessionId) return null;
    const savedUsers = localStorage.getItem(DB_KEYS.USERS_DB);
    const db: User[] = savedUsers ? JSON.parse(savedUsers) : [INITIAL_USER];
    return db.find(u => u.id === sessionId) || null;
  });

  const [groups, setGroups] = useState<Group[]>(() => {
    const saved = localStorage.getItem(DB_KEYS.GROUPS);
    return saved ? JSON.parse(saved) : GROUPS;
  });

  const [posts, setPosts] = useState<Post[]>(() => {
    const saved = localStorage.getItem(DB_KEYS.POSTS);
    return saved ? JSON.parse(saved) : POSTS;
  });

  const [chatRooms, setChatRooms] = useState<ChatRoom[]>(() => {
    const saved = localStorage.getItem(DB_KEYS.CHATS);
    return saved ? JSON.parse(saved) : [];
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem(DB_KEYS.NOTIFICATIONS);
    return saved ? JSON.parse(saved) : [];
  });

  // --- View State ---
  const [view, setView] = useState<AppView>(currentUser ? 'groups' : 'login');
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [selectedChat, setSelectedChat] = useState<ChatRoom | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [postSearchQuery, setPostSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createType, setCreateType] = useState<CreateType | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // --- Persistence Effects ---
  
  useEffect(() => {
    localStorage.setItem(DB_KEYS.USERS_DB, JSON.stringify(usersDb));
  }, [usersDb]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(DB_KEYS.SESSION_USER_ID, currentUser.id);
      setUsersDb(prev => prev.map(u => u.id === currentUser.id ? currentUser : u));
    } else {
      localStorage.removeItem(DB_KEYS.SESSION_USER_ID);
    }
  }, [currentUser]);

  useEffect(() => localStorage.setItem(DB_KEYS.GROUPS, JSON.stringify(groups)), [groups]);
  useEffect(() => localStorage.setItem(DB_KEYS.POSTS, JSON.stringify(posts)), [posts]);
  useEffect(() => localStorage.setItem(DB_KEYS.CHATS, JSON.stringify(chatRooms)), [chatRooms]);
  useEffect(() => localStorage.setItem(DB_KEYS.NOTIFICATIONS, JSON.stringify(notifications)), [notifications]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedChat?.messages]);

  // --- External Activity Simulator (Other Users) ---
  useEffect(() => {
    if (!currentUser || currentUser.joinedGroupIds.length === 0 || view === 'login') return;
    
    const interval = setInterval(() => {
      // 15% chance to simulate someone else posting every 20 seconds
      if (Math.random() < 0.15) {
        const joined = groups.filter(g => currentUser.joinedGroupIds.includes(g.id));
        if (joined.length === 0) return;
        const randomGroup = joined[Math.floor(Math.random() * joined.length)];
        
        addNotification(
          `New post in ${randomGroup.name}`,
          `Someone just shared a trending update in the community!`,
          'post',
          randomGroup.id
        );
      }
    }, 20000);
    
    return () => clearInterval(interval);
  }, [currentUser, groups, view]);

  // --- Handlers ---
  const handleLogin = (e?: React.FormEvent) => {
    e?.preventDefault();
    const email = (document.querySelector('input[type="email"]') as HTMLInputElement)?.value || 'alex@example.com';
    
    let user = usersDb.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      // Create new persistent profile for this email
      user = {
        id: `u-${Date.now()}`,
        name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
        email: email,
        joinedGroupIds: []
      };
      setUsersDb(prev => [...prev, user!]);
    }
    
    setCurrentUser(user);
    setView('groups');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('login');
  };

  const addNotification = (title: string, message: string, type: 'post' | 'chat', targetId: string) => {
    const newNotif: Notification = {
      id: `n-${Date.now()}`,
      title,
      message,
      timestamp: Date.now(),
      isRead: false,
      type,
      targetId
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleJoinGroup = (groupId: string) => {
    if (!currentUser) return;
    const isJoined = currentUser.joinedGroupIds.includes(groupId);
    const updatedIds = isJoined 
      ? currentUser.joinedGroupIds.filter(id => id !== groupId)
      : [...currentUser.joinedGroupIds, groupId];
    setCurrentUser({ ...currentUser, joinedGroupIds: updatedIds });
  };

  const handleChatOnPost = (post: Post) => {
    if (!currentUser) return;
    let room = chatRooms.find(r => r.postId === post.id);
    if (!room) {
      const group = groups.find(g => g.id === post.groupId);
      room = {
        id: `chat-${post.id}`,
        postId: post.id,
        postTitle: post.title,
        groupName: group?.name || 'Group',
        messages: [],
        participantIds: [currentUser.id]
      };
      setChatRooms([...chatRooms, room]);
    } else if (!room.participantIds.includes(currentUser.id)) {
      const updatedRooms = chatRooms.map(r => 
        r.id === room?.id ? { ...r, participantIds: [...r.participantIds, currentUser.id] } : r
      );
      setChatRooms(updatedRooms);
      room = updatedRooms.find(r => r.id === room?.id)!;
    }
    setSelectedChat(room);
    setView('chat-detail');
  };

  const handleSendMessage = (text: string) => {
    if (!currentUser || !selectedChat || !text.trim()) return;
    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      senderName: currentUser.name,
      text: text,
      timestamp: Date.now()
    };
    const updatedRooms = chatRooms.map(room => 
      room.id === selectedChat.id 
        ? { ...room, messages: [...room.messages, newMessage] }
        : room
    );
    setChatRooms(updatedRooms);
    setSelectedChat(updatedRooms.find(r => r.id === selectedChat.id)!);

    // Note: No notification triggered here for current user (Fix: Self-alerts removed)
  };

  const createGroup = (name: string, desc: string, tags: string[]) => {
    const newGroupId = `g-${Date.now()}`;
    const newGroup: Group = {
      id: newGroupId,
      name,
      description: desc,
      memberCount: '1',
      imageUrl: `https://picsum.photos/seed/${name}/200`,
      hashtags: tags
    };
    setGroups([newGroup, ...groups]);
    if (currentUser) {
      setCurrentUser({ ...currentUser, joinedGroupIds: [...currentUser.joinedGroupIds, newGroupId] });
    }
    setShowCreateModal(false);
    setCreateType(null);
  };

  const createPost = (groupId: string, title: string, content: string, tags: string[]) => {
    const newPost: Post = {
      id: `p-${Date.now()}`,
      groupId,
      author: currentUser?.name || 'User',
      timeAgo: 'Just now',
      title,
      content,
      upvotes: 0,
      downvotes: 0,
      commentsCount: 0,
      hashtags: tags
    };
    const group = groups.find(g => g.id === groupId);
    setPosts([newPost, ...posts]);
    setShowCreateModal(false);
    setCreateType(null);
    setSelectedGroup(group || null);
    setView('group-detail');

    // Note: No notification triggered here for current user (Fix: Self-alerts removed)
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  const handleNotificationClick = (notif: Notification) => {
    setNotifications(notifications.map(n => n.id === notif.id ? { ...n, isRead: true } : n));
    if (notif.type === 'post') {
      const g = groups.find(x => x.id === notif.targetId);
      if (g) {
        setSelectedGroup(g);
        setView('group-detail');
      }
    } else {
      const c = chatRooms.find(x => x.id === notif.targetId);
      if (c) {
        setSelectedChat(c);
        setView('chat-detail');
      }
    }
  };

  // --- Filtering ---
  const joinedGroups = useMemo(() => 
    groups.filter(g => currentUser?.joinedGroupIds.includes(g.id)),
    [groups, currentUser]
  );

  const exploreGroups = useMemo(() => 
    groups.filter(g => !currentUser?.joinedGroupIds.includes(g.id) && g.name.toLowerCase().includes(searchQuery.toLowerCase())),
    [groups, currentUser, searchQuery]
  );

  const currentGroupPosts = useMemo(() => {
    if (!selectedGroup) return [];
    return posts.filter(p => p.groupId === selectedGroup.id && 
      (p.title.toLowerCase().includes(postSearchQuery.toLowerCase()) || 
       p.hashtags.some(h => h.toLowerCase().includes(postSearchQuery.toLowerCase())))
    );
  }, [posts, selectedGroup, postSearchQuery]);

  const userChats = useMemo(() => 
    chatRooms.filter(r => r.participantIds.includes(currentUser?.id || '')),
    [chatRooms, currentUser]
  );

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (view === 'login') {
    return (
      <div className={`min-h-screen flex items-center justify-center p-6 ${COLORS.bg}`}>
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-5xl font-extrabold text-white tracking-tighter">CircleUp</h1>
            <p className={`${COLORS.textMuted} mt-2`}>Your community, your conversations.</p>
          </div>
          <div className={`${COLORS.card} p-8 rounded-2xl border ${COLORS.border} shadow-2xl`}>
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-4">
                <div className="relative">
                  <UserIcon className="absolute left-4 top-3.5 w-5 h-5 text-gray-500" />
                  <input required type="email" placeholder="Email Address" defaultValue="alex@example.com" className="w-full pl-12 pr-4 py-3 bg-[#0d1117] border border-[#30363d] rounded-xl focus:ring-2 focus:ring-[#5865f2] outline-none text-white" />
                </div>
                <input required type="password" placeholder="Password" defaultValue="password" className="w-full px-4 py-3 bg-[#0d1117] border border-[#30363d] rounded-xl focus:ring-2 focus:ring-[#5865f2] outline-none text-white" />
              </div>
              <button type="submit" className={`w-full py-3 ${COLORS.accent} ${COLORS.accentHover} text-white font-bold rounded-xl transition-all active:scale-[0.98]`}>
                Sign In
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-screen ${COLORS.bg} text-[#c9d1d9] max-w-lg mx-auto border-x ${COLORS.border} relative overflow-hidden shadow-2xl`}>
      {/* Header */}
      <header className={`px-5 py-4 flex items-center justify-between border-b ${COLORS.border} bg-[#0b0e14]/80 backdrop-blur-md z-30 sticky top-0`}>
        {(view === 'group-detail' || view === 'chat-detail' || view === 'notifications') ? (
          <div className="flex items-center gap-3">
            <button onClick={() => {
              if (view === 'notifications') setView('groups');
              else if (view === 'chat-detail') setView('chats');
              else setView('groups');
            }} className="p-2 hover:bg-[#161b22] rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="font-bold text-lg truncate max-w-[200px]">
              {view === 'chat-detail' ? selectedChat?.postTitle : view === 'notifications' ? 'Notifications' : selectedGroup?.name}
            </h2>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#5865f2] flex items-center justify-center">
                <LayoutGrid className="w-5 h-5 text-white" />
              </div>
              <h2 className="font-extrabold text-xl text-white tracking-tight">
                {view === 'groups' ? 'My Hub' : view === 'explore' ? 'Explore' : 'Chats'}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setView('notifications')} className="p-2 hover:bg-[#161b22] rounded-full relative group">
                <Bell className={`w-5 h-5 transition-colors ${unreadCount > 0 ? 'text-[#5865f2] animate-pulse' : 'text-gray-400'}`} />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-4 h-4 bg-red-500 rounded-full border-2 border-[#0b0e14] text-[8px] flex items-center justify-center font-bold text-white shadow-lg">
                    {unreadCount}
                  </span>
                )}
              </button>
              <button onClick={handleLogout} className="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-full transition-colors">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-5 py-4 scroll-smooth pb-24">
        {view === 'groups' && (
          <div className="space-y-4">
            {joinedGroups.length > 0 ? (
              joinedGroups.map(group => (
                <div key={group.id} onClick={() => { setSelectedGroup(group); setView('group-detail'); }} className={`${COLORS.card} ${COLORS.cardHover} p-4 rounded-2xl flex items-center gap-4 cursor-pointer transition-all border ${COLORS.border}`}>
                  <img src={group.imageUrl} className="w-16 h-16 rounded-xl object-cover shadow-lg" alt={group.name} />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-white truncate">{group.name}</h3>
                    <p className={`text-sm ${COLORS.textMuted} line-clamp-1`}>{group.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Users className="w-3 h-3 text-indigo-400" />
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">{group.memberCount} Members</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20">
                <Users className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p className={COLORS.textMuted}>You haven't joined any groups yet.</p>
                <button onClick={() => setView('explore')} className={`mt-4 px-6 py-2 ${COLORS.accent} rounded-lg text-white font-bold`}>Find Groups</button>
              </div>
            )}
          </div>
        )}

        {view === 'notifications' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-[#8b949e] uppercase tracking-widest">Recent Activity</span>
              <button onClick={markAllAsRead} className="text-xs text-[#5865f2] font-bold hover:underline flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Mark all as read
              </button>
            </div>
            {notifications.length > 0 ? (
              notifications.map(notif => (
                <div 
                  key={notif.id} 
                  onClick={() => handleNotificationClick(notif)}
                  className={`${COLORS.card} p-4 rounded-xl border ${notif.isRead ? COLORS.border : 'border-[#5865f2]/50'} cursor-pointer flex gap-4 transition-all relative overflow-hidden`}
                >
                  {!notif.isRead && <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#5865f2]"></div>}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${notif.type === 'post' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-[#5865f2]/10 text-[#5865f2]'}`}>
                    {notif.type === 'post' ? <Users className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className={`text-sm font-bold ${notif.isRead ? 'text-white' : 'text-indigo-400'}`}>{notif.title}</h4>
                    <p className="text-xs text-[#c9d1d9] mt-1 line-clamp-2">{notif.message}</p>
                    <div className="flex items-center gap-1 mt-2 text-[10px] text-[#8b949e]">
                      <Clock className="w-3 h-3" />
                      {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20 text-[#8b949e]">All caught up! No notifications.</div>
            )}
          </div>
        )}

        {view === 'explore' && (
          <div className="space-y-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b949e]" />
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search for communities..." className="w-full pl-10 pr-4 py-3 bg-[#0d1117] border border-[#30363d] rounded-xl outline-none focus:border-[#5865f2] transition-colors" />
            </div>
            <div className="space-y-4">
              {exploreGroups.map(group => (
                <div key={group.id} className={`${COLORS.card} p-4 rounded-2xl flex items-center gap-4 border ${COLORS.border}`}>
                  <img src={group.imageUrl} className="w-14 h-14 rounded-xl object-cover" alt={group.name} />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-white truncate">{group.name}</h3>
                    <div className="flex gap-2 mt-1">
                      {group.hashtags.slice(0, 2).map(tag => <span key={tag} className="text-[10px] bg-white/5 px-2 py-0.5 rounded-full text-indigo-300">#{tag}</span>)}
                    </div>
                  </div>
                  <button onClick={() => handleJoinGroup(group.id)} className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${currentUser?.joinedGroupIds.includes(group.id) ? 'bg-white/10 text-white' : 'bg-[#5865f2] text-white'}`}>
                    {currentUser?.joinedGroupIds.includes(group.id) ? 'Joined' : 'Join'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'group-detail' && selectedGroup && (
          <div className="space-y-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b949e]" />
              <input value={postSearchQuery} onChange={e => setPostSearchQuery(e.target.value)} placeholder="Search posts or hashtags..." className="w-full pl-10 pr-4 py-3 bg-[#0d1117] border border-[#30363d] rounded-xl outline-none" />
            </div>
            {currentGroupPosts.map(post => (
              <div key={post.id} className={`${COLORS.card} p-5 rounded-2xl border ${COLORS.border} space-y-4`}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-white text-xs">{post.author.charAt(0)}</div>
                  <div className="text-xs">
                    <p className="font-bold text-white">{post.author}</p>
                    <p className={COLORS.textMuted}>{post.timeAgo}</p>
                  </div>
                </div>
                <div>
                  {/* Design Fix: Heading of the post reflects the group name + title */}
                  <h3 className="text-xs font-black text-[#5865f2] uppercase tracking-[0.2em] mb-1">{selectedGroup.name}</h3>
                  <h4 className="text-lg font-bold text-white leading-tight mb-2">{post.title}</h4>
                  <p className="text-sm leading-relaxed text-[#c9d1d9]">{post.content}</p>
                </div>
                <div className="flex gap-2">
                  {post.hashtags.map(tag => <span key={tag} className="text-xs text-[#58a6ff] hover:underline cursor-pointer">#{tag}</span>)}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#30363d]">
                  <div className="flex items-center gap-4 bg-[#0d1117] px-3 py-1.5 rounded-full border border-[#30363d]">
                    <button className="hover:text-green-500 flex items-center gap-1"><ArrowBigUp className="w-5 h-5" /> <span className="text-xs font-bold">{post.upvotes}</span></button>
                    <div className="w-px h-3 bg-[#30363d]"></div>
                    <button className="hover:text-red-500"><ArrowBigDown className="w-5 h-5" /></button>
                  </div>
                  <button onClick={() => handleChatOnPost(post)} className="flex items-center gap-2 bg-[#5865f2] hover:bg-[#4752c4] text-white px-4 py-1.5 rounded-full transition-all active:scale-95 shadow-lg shadow-indigo-500/20">
                    <MessageCircle className="w-4 h-4" />
                    <span className="text-xs font-bold">Chat</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {view === 'chats' && (
          <div className="space-y-2">
            {userChats.length > 0 ? (
              userChats.map(room => (
                <div key={room.id} onClick={() => { setSelectedChat(room); setView('chat-detail'); }} className={`${COLORS.card} ${COLORS.cardHover} p-4 rounded-xl flex items-center gap-4 cursor-pointer transition-all border ${COLORS.border}`}>
                  <div className="w-12 h-12 rounded-full bg-[#5865f2]/20 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-6 h-6 text-[#5865f2]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between items-center mb-0.5">
                      <h4 className="font-bold text-white truncate text-sm">{room.postTitle}</h4>
                      <span className="text-[10px] text-[#8b949e]">{room.messages.length > 0 ? new Date(room.messages[room.messages.length - 1].timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}</span>
                    </div>
                    <p className="text-xs text-[#5865f2] font-semibold truncate mb-1">{room.groupName}</p>
                    <p className={`text-xs ${COLORS.textMuted} truncate`}>
                      {room.messages.length > 0 ? `${room.messages[room.messages.length - 1].senderName}: ${room.messages[room.messages.length - 1].text}` : 'Join the conversation...'}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20 text-[#8b949e]">No chats yet. Hit 'Chat' on a post!</div>
            )}
          </div>
        )}

        {view === 'chat-detail' && selectedChat && (
          <div className="flex flex-col h-full -mt-4 pb-4">
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 py-4">
              <div className="text-center mb-6">
                <span className="text-[10px] bg-[#5865f2]/10 text-[#5865f2] px-3 py-1 rounded-full font-bold uppercase tracking-widest">{selectedChat.groupName}</span>
                <p className="text-white font-bold mt-2 px-6">{selectedChat.postTitle}</p>
              </div>
              {selectedChat.messages.length === 0 && (
                <div className="text-center text-[#8b949e] text-sm mt-10">Be the first to say something!</div>
              )}
              {selectedChat.messages.map(msg => (
                <div key={msg.id} className={`flex flex-col ${msg.senderId === currentUser?.id ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl shadow-sm ${msg.senderId === currentUser?.id ? 'bg-[#5865f2] text-white rounded-tr-none' : 'bg-[#30363d] text-[#c9d1d9] rounded-tl-none'}`}>
                    <p className="text-[10px] font-black opacity-60 mb-1 uppercase tracking-tighter">{msg.senderName}</p>
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                  </div>
                  <span className="text-[9px] mt-1 text-[#8b949e] px-1">{new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <div className="mt-auto pt-4 flex gap-2">
              <input id="chat-msg" onKeyDown={e => e.key === 'Enter' && (handleSendMessage((e.target as HTMLInputElement).value), (e.target as HTMLInputElement).value = '')} placeholder="Write something..." className="flex-1 bg-[#0d1117] border border-[#30363d] rounded-full px-5 py-2.5 outline-none focus:border-[#5865f2] transition-colors text-white" />
              <button onClick={() => { const el = document.getElementById('chat-msg') as HTMLInputElement; handleSendMessage(el.value); el.value = ''; }} className={`p-3 ${COLORS.accent} rounded-full text-white active:scale-90 transition-transform`}>
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer Nav */}
      <nav className={`shrink-0 flex items-center justify-around border-t ${COLORS.border} px-6 py-4 bg-[#0b0e14]/95 backdrop-blur-md z-40 fixed bottom-0 left-0 right-0 max-w-lg mx-auto`}>
        <NavBtn active={view === 'groups' || view === 'group-detail'} icon={<Users />} label="Hub" onClick={() => setView('groups')} />
        <NavBtn active={false} icon={<Plus />} label="Create" onClick={() => setShowCreateModal(true)} primary />
        <NavBtn active={view === 'explore'} icon={<Compass />} label="Explore" onClick={() => setView('explore')} />
        <NavBtn active={view === 'chats' || view === 'chat-detail'} icon={<MessageCircle />} label="Chats" onClick={() => setView('chats')} />
      </nav>

      {/* Creation Modal */}
      {showCreateModal && (
        <div className="absolute inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-5">
          <div className={`${COLORS.card} w-full max-w-sm rounded-3xl p-6 border ${COLORS.border} shadow-2xl relative animate-in slide-in-from-bottom duration-300`}>
            <button onClick={() => { setShowCreateModal(false); setCreateType(null); }} className="absolute right-4 top-4 p-1 hover:bg-white/5 rounded-full text-gray-400 hover:text-white"><X className="w-6 h-6" /></button>
            
            {!createType ? (
              <div className="space-y-4 pt-6 text-center">
                <h3 className="text-xl font-black text-white">Create New</h3>
                <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => setCreateType(CreateType.GROUP)} className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-[#0d1117] border border-[#30363d] hover:border-[#5865f2] transition-all group">
                    <div className="p-3 bg-indigo-500/10 group-hover:bg-indigo-500 rounded-xl text-indigo-400 group-hover:text-white transition-colors"><Users className="w-6 h-6" /></div>
                    <span className="font-bold text-sm">Group</span>
                  </button>
                  <button onClick={() => setCreateType(CreateType.POST)} className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-[#0d1117] border border-[#30363d] hover:border-[#5865f2] transition-all group">
                    <div className="p-3 bg-indigo-500/10 group-hover:bg-indigo-500 rounded-xl text-indigo-400 group-hover:text-white transition-colors"><Plus className="w-6 h-6" /></div>
                    <span className="font-bold text-sm">Post</span>
                  </button>
                </div>
              </div>
            ) : createType === CreateType.GROUP ? (
              <form onSubmit={e => { e.preventDefault(); const f = e.target as any; createGroup(f.name.value, f.desc.value, f.tags.value.split(' ')); }} className="space-y-4 pt-6">
                <h3 className="font-bold text-white">New Community</h3>
                <input required name="name" placeholder="Name your group" className="w-full bg-[#0d1117] p-3 rounded-xl border border-[#30363d] outline-none focus:border-[#5865f2] text-white" />
                <textarea required name="desc" placeholder="What's it for?" className="w-full bg-[#0d1117] p-3 rounded-xl border border-[#30363d] h-20 outline-none focus:border-[#5865f2] text-white" />
                <input name="tags" placeholder="Hashtags (e.g. art tech news)" className="w-full bg-[#0d1117] p-3 rounded-xl border border-[#30363d] outline-none focus:border-[#5865f2] text-white" />
                <button type="submit" className={`w-full py-3 ${COLORS.accent} text-white font-bold rounded-xl`}>Create Group</button>
              </form>
            ) : (
              <form onSubmit={e => { e.preventDefault(); const f = e.target as any; createPost(f.group.value, f.title.value, f.content.value, f.tags.value.split(' ')); }} className="space-y-4 pt-6">
                <h3 className="font-bold text-white">New Post</h3>
                <select required name="group" className="w-full bg-[#0d1117] p-3 rounded-xl border border-[#30363d] outline-none focus:border-[#5865f2] text-white">
                  <option value="">Choose a Group</option>
                  {joinedGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
                <input required name="title" placeholder="Post Title" className="w-full bg-[#0d1117] p-3 rounded-xl border border-[#30363d] outline-none focus:border-[#5865f2] text-white" />
                <textarea required name="content" placeholder="Share your thoughts..." className="w-full bg-[#0d1117] p-3 rounded-xl border border-[#30363d] h-24 outline-none focus:border-[#5865f2] text-white" />
                <input name="tags" placeholder="Hashtags (space separated)" className="w-full bg-[#0d1117] p-3 rounded-xl border border-[#30363d] outline-none focus:border-[#5865f2] text-white" />
                <button type="submit" className={`w-full py-3 ${COLORS.accent} text-white font-bold rounded-xl`}>Post Now</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const NavBtn: React.FC<{ active: boolean, icon: any, label: string, onClick: () => void, primary?: boolean }> = ({ active, icon, label, onClick, primary }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all ${primary ? '-mt-12 bg-[#5865f2] p-4 rounded-full text-white shadow-xl shadow-indigo-500/30 active:scale-90' : active ? 'text-[#5865f2]' : 'text-[#8b949e] hover:text-[#c9d1d9]'}`}>
    {React.cloneElement(icon, { className: primary ? 'w-6 h-6' : 'w-5 h-5' })}
    {!primary && <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>}
  </button>
);

export default App;
