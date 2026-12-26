import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Send,
  Paperclip,
  Video,
  Search,
  MessageSquare,
  Sparkles,
  Check,
  CheckCheck,
  Image as ImageIcon,
  FileText,
  User as UserIcon
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import { uploadFileToFirebase } from '../../config/firebase';
import { ConversationItem, ChatMessage } from '../../types/chat';
import { Avatar } from '../../components/common/Avatar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Skeleton } from '../../components/common/Skeleton';

export const ChatPage: React.FC = () => {
  const { user } = useAuth();
  const { socket, onlineUsers, startCall } = useSocket();
  const queryClient = useQueryClient();

  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Fetch Conversation Threads
  const { data: conversations, isLoading: isConvsLoading, refetch: refetchConversations } = useQuery({
    queryKey: ['chat-conversations'],
    queryFn: async () => {
      const res = await api.get('/chat/conversations');
      return res.data?.data as ConversationItem[];
    },
    enabled: !!user,
  });

  // Set default active conversation if available
  useEffect(() => {
    if (!activeConversationId && conversations && conversations.length > 0) {
      setActiveConversationId(conversations[0]._id);
    }
  }, [conversations, activeConversationId]);

  // Fetch Messages for Active Conversation
  const { data: messages, isLoading: isMsgsLoading, refetch: refetchMessages } = useQuery({
    queryKey: ['chat-messages', activeConversationId],
    queryFn: async () => {
      if (!activeConversationId) return [];
      const res = await api.get(`/chat/messages/${activeConversationId}`);
      return res.data?.data as ChatMessage[];
    },
    enabled: !!activeConversationId,
  });

  // Socket event listener for incoming messages & typing
  useEffect(() => {
    if (!socket || !activeConversationId) return;

    socket.emit('join_conversation', activeConversationId);

    const handleNewMessage = (newMsg: ChatMessage) => {
      queryClient.setQueryData(['chat-messages', activeConversationId], (old: ChatMessage[] = []) => {
        // avoid duplicates
        if (old.some((m) => m._id === newMsg._id)) return old;
        return [...old, newMsg];
      });
      refetchConversations();
    };

    const handleTyping = (data: { conversationId: string; userName: string }) => {
      if (data.conversationId === activeConversationId) {
        setTypingUser(data.userName);
      }
    };

    const handleStopTyping = (data: { conversationId: string }) => {
      if (data.conversationId === activeConversationId) {
        setTypingUser(null);
      }
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleTyping);
    socket.on('user_stopped_typing', handleStopTyping);

    return () => {
      socket.emit('leave_conversation', activeConversationId);
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleTyping);
      socket.off('user_stopped_typing', handleStopTyping);
    };
  }, [socket, activeConversationId, queryClient, refetchConversations]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send Message Mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ text, attachmentUrl, attachmentType }: { text?: string; attachmentUrl?: string; attachmentType?: string }) => {
      const res = await api.post('/chat/messages', {
        conversationId: activeConversationId,
        text,
        attachmentUrl,
        attachmentType,
      });
      return res.data?.data as ChatMessage;
    },
    onSuccess: (newMsg) => {
      setMessageText('');
      queryClient.setQueryData(['chat-messages', activeConversationId], (old: ChatMessage[] = []) => {
        return [...old, newMsg];
      });
      refetchConversations();
      if (socket && activeConversationId && user) {
        socket.emit('typing_stop', { conversationId: activeConversationId, userId: user._id });
      }
    },
  });

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!messageText.trim() || !activeConversationId) return;
    sendMessageMutation.mutate({ text: messageText.trim() });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeConversationId) return;

    setIsUploadingFile(true);
    try {
      const downloadUrl = await uploadFileToFirebase(file, 'chat_attachments');
      const isImg = file.type.startsWith('image/');
      sendMessageMutation.mutate({
        text: '',
        attachmentUrl: downloadUrl,
        attachmentType: isImg ? 'image' : 'document',
      });
    } catch {
      alert('Failed to upload file');
    } finally {
      setIsUploadingFile(false);
    }
  };

  const handleTypingChange = (val: string) => {
    setMessageText(val);
    if (!socket || !activeConversationId || !user) return;

    if (val.length > 0 && !isTyping) {
      setIsTyping(true);
      socket.emit('typing_start', {
        conversationId: activeConversationId,
        userId: user._id,
        userName: user.name,
      });
    } else if (val.length === 0 && isTyping) {
      setIsTyping(false);
      socket.emit('typing_stop', {
        conversationId: activeConversationId,
        userId: user._id,
      });
    }
  };

  const activeConv = conversations?.find((c) => c._id === activeConversationId);
  const activePeer = activeConv?.participant;
  const isPeerOnline = activePeer ? onlineUsers.includes(activePeer._id) : false;

  const filteredConversations = (conversations || []).filter((c) =>
    c.participant?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 h-[calc(100vh-8rem)]">
      <div className="rounded-3xl bg-white border border-slate-200/90 shadow-premium h-full flex overflow-hidden">
        {/* Left Sidebar: Threads */}
        <div className="w-full md:w-80 lg:w-96 border-r border-slate-200/80 flex flex-col bg-slate-50/50">
          <div className="p-4 border-b border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Direct Messages</h2>
              <span className="text-xs text-slate-500 font-medium">
                {onlineUsers.length} online
              </span>
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {isConvsLoading ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} height={60} className="rounded-xl" />
                ))}
              </div>
            ) : filteredConversations.length > 0 ? (
              filteredConversations.map((conv) => {
                const isOnline = onlineUsers.includes(conv.participant?._id);
                const isSelected = conv._id === activeConversationId;

                return (
                  <button
                    key={conv._id}
                    type="button"
                    onClick={() => setActiveConversationId(conv._id)}
                    className={`w-full p-4 text-left flex items-start gap-3 transition-colors ${
                      isSelected ? 'bg-brand-50/80 border-r-4 border-brand-600' : 'hover:bg-white'
                    }`}
                  >
                    <Avatar
                      name={conv.participant?.name || 'User'}
                      src={conv.participant?.avatar}
                      size="md"
                      isOnline={isOnline}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900 truncate">
                          {conv.participant?.name}
                        </h4>
                        <span className="text-[10px] text-slate-400 whitespace-nowrap">
                          {new Date(conv.lastMessageAt).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {conv.lastMessage || 'Started conversation'}
                      </p>
                    </div>

                    {conv.unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-brand-600 text-white text-[10px] font-bold">
                        {conv.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            ) : (
              <div className="p-8 text-center text-xs text-slate-400 space-y-2">
                <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
                <p>No active conversations yet.</p>
                <p className="text-[11px] text-slate-400">
                  Book a session or visit a mentor profile to start chatting!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Chat Window */}
        <div className="flex-1 flex flex-col bg-white">
          {activePeer ? (
            <>
              {/* Active Header */}
              <div className="h-16 px-6 border-b border-slate-200 flex items-center justify-between bg-white">
                <div className="flex items-center gap-3">
                  <Avatar
                    name={activePeer.name}
                    src={activePeer.avatar}
                    size="sm"
                    isOnline={isPeerOnline}
                  />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 leading-tight">
                      {activePeer.name}
                    </h3>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isPeerOnline ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                      />
                      {isPeerOnline ? 'Online now' : 'Offline'}
                    </span>
                  </div>
                </div>

                {/* Video Call Trigger Action */}
                <Button
                  variant="credit"
                  size="sm"
                  leftIcon={<Video className="w-4 h-4" />}
                  onClick={() =>
                    startCall(activePeer._id, activePeer.name, activePeer.avatar)
                  }
                >
                  Start Video Call
                </Button>
              </div>

              {/* Message Stream */}
              <div className="flex-1 p-6 overflow-y-auto space-y-3 bg-slate-50/40">
                {isMsgsLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton
                        key={i}
                        height={40}
                        width={i % 2 === 0 ? '60%' : '45%'}
                        className={i % 2 === 0 ? 'ml-auto rounded-2xl' : 'mr-auto rounded-2xl'}
                      />
                    ))}
                  </div>
                ) : messages && messages.length > 0 ? (
                  messages.map((msg) => {
                    const isMine = msg.sender?._id?.toString() === user?._id?.toString();
                    return (
                      <div
                        key={msg._id}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-sm sm:max-w-md rounded-2xl px-4 py-2.5 text-xs shadow-subtle ${
                            isMine
                              ? 'bg-brand-600 text-white rounded-br-none'
                              : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                          }`}
                        >
                          {/* Image Attachment */}
                          {msg.attachmentType === 'image' && msg.attachmentUrl && (
                            <a
                              href={msg.attachmentUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="block mb-2 overflow-hidden rounded-xl"
                            >
                              <img
                                src={msg.attachmentUrl}
                                alt="attachment"
                                className="max-h-48 object-cover rounded-xl hover:scale-105 transition-transform"
                              />
                            </a>
                          )}

                          {/* File Attachment */}
                          {msg.attachmentType === 'document' && msg.attachmentUrl && (
                            <a
                              href={msg.attachmentUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-2 p-2 rounded-xl bg-black/10 mb-2 font-medium underline"
                            >
                              <FileText className="w-4 h-4" /> View Shared File
                            </a>
                          )}

                          {msg.text && <p className="leading-relaxed">{msg.text}</p>}
                        </div>

                        <span className="text-[10px] text-slate-400 mt-1 px-1">
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-16 text-center text-xs text-slate-400 space-y-2">
                    <Sparkles className="w-6 h-6 text-brand-400 mx-auto" />
                    <p>Start your collaborative peer discussion!</p>
                  </div>
                )}

                {/* Typing Indicator */}
                {typingUser && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 italic">
                    <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
                    <span>{typingUser} is typing...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <form
                onSubmit={handleSend}
                className="p-4 border-t border-slate-200 flex items-center gap-3 bg-white"
              >
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingFile}
                  className="p-2 text-slate-400 hover:text-brand-600 transition-colors"
                  title="Attach file or image"
                >
                  <Paperclip className="w-5 h-5" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <input
                  type="text"
                  placeholder="Type your message..."
                  value={messageText}
                  onChange={(e) => handleTypingChange(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={!messageText.trim()}
                  rightIcon={<Send className="w-4 h-4" />}
                >
                  Send
                </Button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-3 text-slate-400">
              <MessageSquare className="w-12 h-12 text-slate-300" />
              <h3 className="font-bold text-slate-700">Select a conversation</h3>
              <p className="text-xs max-w-xs">
                Pick a peer from the left sidebar to start real-time messaging or launch a 1-on-1 video call.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
