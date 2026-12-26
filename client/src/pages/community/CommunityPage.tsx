import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MessageSquare,
  FileText,
  Plus,
  Search,
  ThumbsUp,
  Eye,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  Download,
  Share2,
  Filter,
  Send,
  ArrowRight,
  BookOpen,
  Code,
  GraduationCap,
  Paperclip,
  Check
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { uploadFileToFirebase } from '../../config/firebase';
import {
  ForumPostItem,
  ForumReplyItem,
  ResourceItem,
  ForumCategory,
  ResourceCategory,
  ResourceType,
} from '../../types/community';
import { Avatar } from '../../components/common/Avatar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { Skeleton } from '../../components/common/Skeleton';

export const CommunityPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<'forum' | 'resources'>('forum');

  // Forum States
  const [selectedForumCategory, setSelectedForumCategory] = useState<string>('all');
  const [forumSearch, setForumSearch] = useState('');
  const [forumSortBy, setForumSortBy] = useState<'popular' | 'newest' | 'unanswered'>('popular');
  const [isNewPostModalOpen, setIsNewPostModalOpen] = useState(false);
  const [activePostId, setActivePostId] = useState<string | null>(null);

  // New Post Form
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postCategory, setPostCategory] = useState<ForumCategory>('general');
  const [postTags, setPostTags] = useState('');

  // Thread Detail & Reply Form
  const [replyContent, setReplyContent] = useState('');

  // Resources States
  const [selectedResourceCategory, setSelectedResourceCategory] = useState<string>('all');
  const [resourceSearch, setResourceSearch] = useState('');
  const [isNewResourceModalOpen, setIsNewResourceModalOpen] = useState(false);

  // New Resource Form
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceDesc, setResourceDesc] = useState('');
  const [resourceCat, setResourceCat] = useState<ResourceCategory>('programming');
  const [resourceType, setResourceType] = useState<ResourceType>('cheatsheet');
  const [resourceExtUrl, setResourceExtUrl] = useState('');
  const [resourceTags, setResourceTags] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);

  // Fetch Forum Posts
  const { data: forumData, isLoading: isForumLoading } = useQuery({
    queryKey: ['forum-posts', selectedForumCategory, forumSearch, forumSortBy],
    queryFn: async () => {
      const res = await api.get('/forum/posts', {
        params: {
          category: selectedForumCategory,
          search: forumSearch || undefined,
          sortBy: forumSortBy,
        },
      });
      return res.data?.data as ForumPostItem[];
    },
  });

  // Fetch Active Thread Details
  const { data: activeThreadData, isLoading: isThreadLoading, refetch: refetchThread } = useQuery({
    queryKey: ['forum-post-detail', activePostId],
    queryFn: async () => {
      if (!activePostId) return null;
      const res = await api.get(`/forum/posts/${activePostId}`);
      return res.data?.data as { post: ForumPostItem; replies: ForumReplyItem[] };
    },
    enabled: !!activePostId,
  });

  // Fetch Resources
  const { data: resourcesData, isLoading: isResourcesLoading } = useQuery({
    queryKey: ['learning-resources', selectedResourceCategory, resourceSearch],
    queryFn: async () => {
      const res = await api.get('/resources', {
        params: {
          category: selectedResourceCategory,
          search: resourceSearch || undefined,
        },
      });
      return res.data?.data as ResourceItem[];
    },
  });

  // Create Post Mutation
  const createPostMutation = useMutation({
    mutationFn: async () => {
      const tags = postTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      await api.post('/forum/posts', {
        title: postTitle,
        content: postContent,
        category: postCategory,
        tags,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forum-posts'] });
      setIsNewPostModalOpen(false);
      setPostTitle('');
      setPostContent('');
      setPostTags('');
    },
  });

  // Upvote Post Mutation
  const upvotePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      await api.post(`/forum/posts/${postId}/upvote`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forum-posts'] });
      if (activePostId) refetchThread();
    },
  });

  // Create Reply Mutation
  const createReplyMutation = useMutation({
    mutationFn: async () => {
      if (!activePostId || !replyContent.trim()) return;
      await api.post(`/forum/posts/${activePostId}/replies`, { content: replyContent });
    },
    onSuccess: () => {
      setReplyContent('');
      refetchThread();
      queryClient.invalidateQueries({ queryKey: ['forum-posts'] });
    },
  });

  // Accept Answer Mutation
  const acceptAnswerMutation = useMutation({
    mutationFn: async (replyId: string) => {
      await api.post(`/forum/replies/${replyId}/accept`);
    },
    onSuccess: () => {
      refetchThread();
      queryClient.invalidateQueries({ queryKey: ['forum-posts'] });
    },
  });

  // Create Resource Mutation
  const createResourceMutation = useMutation({
    mutationFn: async (downloadUrl?: string) => {
      const tags = resourceTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      await api.post('/resources', {
        title: resourceTitle,
        description: resourceDesc,
        category: resourceCat,
        resourceType,
        fileUrl: downloadUrl || undefined,
        externalUrl: resourceExtUrl || undefined,
        tags,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['learning-resources'] });
      setIsNewResourceModalOpen(false);
      setResourceTitle('');
      setResourceDesc('');
      setResourceExtUrl('');
      setSelectedFile(null);
      setResourceTags('');
    },
  });

  // Toggle Resource Upvote Mutation
  const upvoteResourceMutation = useMutation({
    mutationFn: async (resId: string) => {
      await api.post(`/resources/${resId}/upvote`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['learning-resources'] });
    },
  });

  const handleShareResourceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resourceTitle || !resourceDesc) return;

    setIsUploadingFile(true);
    try {
      let downloadUrl = '';
      if (selectedFile) {
        downloadUrl = await uploadFileToFirebase(selectedFile, 'learning_resources');
      }
      await createResourceMutation.mutateAsync(downloadUrl);
    } catch {
      alert('Failed to upload resource');
    } finally {
      setIsUploadingFile(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Banner */}
      <div className="rounded-3xl bg-white border-2 border-black p-8 sm:p-10 shadow-[6px_6px_0px_0px_#000] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FFDE59] text-black text-xs font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_#000]">
            <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Collaborative Peer Knowledge Network</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-black uppercase">
            Community Knowledge Hub
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 font-bold leading-relaxed">
            Exchange engineering insights, get technical help from vetted mentors, and explore curated cheatsheets and study guides.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-black hover:bg-slate-100 text-xs font-black border-2 border-black shadow-[3px_3px_0px_0px_#000]"
            onClick={() => setIsNewPostModalOpen(true)}
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Start Discussion</span>
          </button>

          <button
            type="button"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFDE59] text-black hover:bg-[#ffe680] text-xs font-black border-2 border-black shadow-[3px_3px_0px_0px_#000]"
            onClick={() => setIsNewResourceModalOpen(true)}
          >
            <Share2 className="w-4 h-4 stroke-[2.5]" />
            <span>Share Resource</span>
          </button>
        </div>
      </div>

      {/* Main Mode Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab('forum')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black border-2 transition-all ${
            activeTab === 'forum'
              ? 'bg-black text-white border-black shadow-[3px_3px_0px_0px_#000]'
              : 'bg-white text-black border-black hover:bg-[#FFDE59] shadow-[2px_2px_0px_0px_#000]'
          }`}
        >
          <MessageSquare className="w-4 h-4 stroke-[2.5]" />
          <span>Peer Discussions ({forumData?.length || 0})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('resources')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black border-2 transition-all ${
            activeTab === 'resources'
              ? 'bg-black text-white border-black shadow-[3px_3px_0px_0px_#000]'
              : 'bg-white text-black border-black hover:bg-[#FFDE59] shadow-[2px_2px_0px_0px_#000]'
          }`}
        >
          <FileText className="w-4 h-4 stroke-[2.5]" />
          <span>Learning Resources & Cheat Sheets ({resourcesData?.length || 0})</span>
        </button>
      </div>

      {/* VIEW 1: PEER DISCUSSIONS FORUM */}
      {activeTab === 'forum' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="rounded-2xl bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_#000] flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Category Filter Chips */}
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
              {['all', 'general', 'programming', 'ai-ml', 'career', 'collaboration'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedForumCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase whitespace-nowrap transition-all border-2 border-black ${
                    selectedForumCategory === cat
                      ? 'bg-black text-white shadow-[2px_2px_0px_0px_#000]'
                      : 'bg-white text-black hover:bg-[#FFDE59] shadow-[1px_1px_0px_0px_#000]'
                  }`}
                >
                  {cat === 'ai-ml' ? 'AI / ML' : cat}
                </button>
              ))}
            </div>

            {/* Search & Sort */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <input
                  type="text"
                  placeholder="Search discussions..."
                  value={forumSearch}
                  onChange={(e) => setForumSearch(e.target.value)}
                  className="w-full rounded-xl border-2 border-black bg-white py-1.5 pl-8 pr-3 text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000]"
                />
                <Search className="w-3.5 h-3.5 text-black absolute left-2.5 top-2.5" />
              </div>

              <select
                value={forumSortBy}
                onChange={(e) => setForumSortBy(e.target.value as any)}
                className="rounded-xl border-2 border-black bg-white py-1.5 px-3 text-xs font-black text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              >
                <option value="popular">Most Upvoted</option>
                <option value="newest">Newest First</option>
                <option value="unanswered">Unanswered</option>
              </select>
            </div>
          </div>

          {/* Posts Feed */}
          {isForumLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-28 rounded-2xl bg-white border-2 border-black animate-pulse" />
              ))}
            </div>
          ) : forumData && forumData.length > 0 ? (
            <div className="space-y-4">
              {forumData.map((post) => (
                <div
                  key={post._id}
                  className="rounded-3xl bg-white border-2 border-black p-6 shadow-[4px_4px_0px_0px_#000] hover:shadow-[6px_6px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all flex flex-col sm:flex-row items-start gap-5 cursor-pointer"
                  onClick={() => setActivePostId(post._id)}
                >
                  {/* Upvote Pill */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!user) return alert('Please login to upvote');
                      upvotePostMutation.mutate(post._id);
                    }}
                    className="flex sm:flex-col items-center justify-center gap-1 p-3 rounded-2xl bg-[#FAF8F5] border-2 border-black hover:bg-[#FFDE59] text-black transition-all min-w-[56px] shadow-[2px_2px_0px_0px_#000]"
                  >
                    <ThumbsUp className="w-4 h-4 stroke-[2.5]" />
                    <span className="font-black text-xs">{post.upvoteCount}</span>
                  </button>

                  {/* Post Content */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded border border-black bg-[#FFDE59] text-black font-black text-[10px] uppercase shadow-[1px_1px_0px_0px_#000]">
                        {post.category === 'ai-ml' ? 'AI / ML' : post.category}
                      </span>
                      {post.isResolved && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-black bg-emerald-200 text-black font-black text-[10px] uppercase shadow-[1px_1px_0px_0px_#000]">
                          <CheckCircle2 className="w-3 h-3 stroke-[2.5]" />
                          <span>Resolved</span>
                        </span>
                      )}
                      <span className="text-[11px] font-bold text-slate-600">
                        Posted by <strong className="text-black font-black">{post.author?.name}</strong> •{' '}
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="font-black text-base text-black hover:text-emerald-700 transition-colors">
                      {post.title}
                    </h3>

                    <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed font-medium">
                      {post.content}
                    </p>

                    {/* Tags & Meta Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex flex-wrap gap-1.5">
                        {post.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-[#FAF8F5] text-black border border-black text-[10px] font-black uppercase"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-4 text-xs font-black text-black">
                        <span className="flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5" />
                          {post.repliesCount} answers
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" />
                          {post.views} views
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border-2 border-dashed border-black bg-white p-12 text-center space-y-3 max-w-md mx-auto">
              <MessageSquare className="w-10 h-10 text-black mx-auto stroke-[2.5]" />
              <h3 className="font-black text-black">No discussions found</h3>
              <p className="text-xs text-slate-700 font-bold">
                Be the first to ask an engineering question or start a study thread in this category!
              </p>
              <button
                type="button"
                onClick={() => setIsNewPostModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#FFDE59] border-2 border-black text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#ffe680]"
              >
                Start New Topic
              </button>
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: LEARNING RESOURCES REPOSITORY */}
      {activeTab === 'resources' && (
        <div className="space-y-6">
          {/* Category Pills */}
          <div className="rounded-2xl bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_#000] flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
              {['all', 'programming', 'ai-ml', 'design', 'career', 'notes'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedResourceCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase whitespace-nowrap transition-all border-2 border-black ${
                    selectedResourceCategory === cat
                      ? 'bg-black text-white shadow-[2px_2px_0px_0px_#000]'
                      : 'bg-white text-black hover:bg-[#FFDE59] shadow-[1px_1px_0px_0px_#000]'
                  }`}
                >
                  {cat === 'ai-ml' ? 'AI / ML' : cat}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <input
                type="text"
                placeholder="Search cheatsheets & guides..."
                value={resourceSearch}
                onChange={(e) => setResourceSearch(e.target.value)}
                className="w-full rounded-xl border-2 border-black bg-white py-1.5 pl-8 pr-3 text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000]"
              />
              <Search className="w-3.5 h-3.5 text-black absolute left-2.5 top-2.5" />
            </div>
          </div>

          {/* Resources Grid */}
          {isResourcesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-48 rounded-3xl bg-white border-2 border-black animate-pulse" />
              ))}
            </div>
          ) : resourcesData && resourcesData.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resourcesData.map((res) => (
                <div
                  key={res._id}
                  className="rounded-3xl bg-white border-2 border-black p-6 shadow-[4px_4px_0px_0px_#000] hover:shadow-[6px_6px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded border border-black bg-[#FFDE59] text-black font-black text-[10px] uppercase shadow-[1px_1px_0px_0px_#000]">
                        {res.resourceType}
                      </span>
                      <span className="text-[10px] text-black font-black uppercase tracking-wider bg-[#FAF8F5] px-2 py-0.5 rounded border border-black">
                        {res.category === 'ai-ml' ? 'AI / ML' : res.category}
                      </span>
                    </div>

                    <h4 className="font-black text-sm text-black leading-snug">
                      {res.title}
                    </h4>

                    <p className="text-xs text-slate-700 line-clamp-3 leading-relaxed font-medium">
                      {res.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {res.tags.map((tag, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-[#FAF8F5] text-black border border-black text-[10px] font-black uppercase"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t-2 border-black flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        if (!user) return alert('Login to upvote resources');
                        upvoteResourceMutation.mutate(res._id);
                      }}
                      className="flex items-center gap-1.5 text-xs text-black font-black hover:text-emerald-700 transition-colors"
                    >
                      <ThumbsUp className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>{res.upvoteCount} Upvotes</span>
                    </button>

                    {res.fileUrl || res.externalUrl ? (
                      <a
                        href={res.fileUrl || res.externalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFDE59] text-black hover:bg-[#ffe680] text-xs font-black border-2 border-black shadow-[2px_2px_0px_0px_#000] transition-all"
                      >
                        <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Access Guide</span>
                      </a>
                    ) : (
                      <span className="text-xs text-slate-600 font-bold italic">Reference Guide</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border-2 border-dashed border-black bg-white p-12 text-center space-y-3 max-w-md mx-auto">
              <FileText className="w-10 h-10 text-black mx-auto stroke-[2.5]" />
              <h3 className="font-black text-black">No resources found</h3>
              <p className="text-xs text-slate-700 font-bold">
                Share a cheatsheet or architectural document to help fellow learners!
              </p>
              <button
                type="button"
                onClick={() => setIsNewResourceModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#FFDE59] border-2 border-black text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#ffe680]"
              >
                Upload Resource
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: THREAD DETAIL & REPLIES SLIDEOVER/MODAL */}
      {activePostId && activeThreadData && (
        <Modal
          isOpen={!!activePostId}
          onClose={() => setActivePostId(null)}
          title={activeThreadData.post.title}
          description={`Discussion in #${activeThreadData.post.category}`}
          maxWidth="2xl"
        >
          <div className="space-y-6 max-h-[75vh] overflow-y-auto pr-2 text-slate-800">
            {/* Original Post */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Avatar
                    name={activeThreadData.post.author?.name}
                    src={activeThreadData.post.author?.avatar}
                    size="sm"
                  />
                  <div>
                    <h4 className="font-bold text-xs text-slate-900">
                      {activeThreadData.post.author?.name}
                    </h4>
                    <p className="text-[10px] text-slate-400">
                      Level {activeThreadData.post.author?.level} •{' '}
                      {activeThreadData.post.author?.levelTitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => upvotePostMutation.mutate(activeThreadData.post._id)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-brand-600 shadow-sm"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>{activeThreadData.post.upvoteCount}</span>
                </button>
              </div>

              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                {activeThreadData.post.content}
              </p>
            </div>

            {/* Answers / Replies Stream */}
            <div className="space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700">
                Responses ({activeThreadData.replies?.length || 0})
              </h4>

              {activeThreadData.replies && activeThreadData.replies.length > 0 ? (
                activeThreadData.replies.map((reply) => {
                  const isPostAuthor =
                    user?._id?.toString() === activeThreadData.post.author?._id?.toString();

                  return (
                    <div
                      key={reply._id}
                      className={`p-4 rounded-2xl border transition-all space-y-2.5 ${
                        reply.isAcceptedAnswer
                          ? 'bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-500/20'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            name={reply.author?.name}
                            src={reply.author?.avatar}
                            size="sm"
                          />
                          <div>
                            <span className="font-bold text-xs text-slate-900">
                              {reply.author?.name}
                            </span>
                            <span className="text-[10px] text-slate-400 block">
                              {new Date(reply.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {reply.isAcceptedAnswer && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                              <CheckCircle2 className="w-3 h-3" />
                              Accepted Solution
                            </span>
                          )}

                          {isPostAuthor && !reply.isAcceptedAnswer && (
                            <button
                              type="button"
                              onClick={() => acceptAnswerMutation.mutate(reply._id)}
                              className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 hover:underline"
                            >
                              Accept as Solution
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                        {reply.content}
                      </p>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-slate-400 italic">
                  No responses yet. Be the first to share an answer!
                </p>
              )}
            </div>

            {/* Post Reply Form */}
            {user ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  createReplyMutation.mutate();
                }}
                className="pt-3 border-t border-slate-200 space-y-3"
              >
                <textarea
                  rows={3}
                  required
                  placeholder="Type your technical insight or answer..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={!replyContent.trim()}
                    isLoading={createReplyMutation.isPending}
                    rightIcon={<Send className="w-3.5 h-3.5" />}
                  >
                    Post Answer
                  </Button>
                </div>
              </form>
            ) : (
              <div className="p-4 rounded-xl bg-slate-100 text-center text-xs text-slate-600">
                Please sign in to reply to this discussion.
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* MODAL 2: CREATE DISCUSSION TOPIC */}
      {isNewPostModalOpen && (
        <Modal
          isOpen={isNewPostModalOpen}
          onClose={() => setIsNewPostModalOpen(false)}
          title="Start a Community Discussion"
          description="Ask questions, share ideas, or request architectural advice from mentors"
          maxWidth="lg"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createPostMutation.mutate();
            }}
            className="space-y-4 text-slate-800"
          >
            <Input
              label="Topic Title"
              placeholder="e.g. Best practices for real-time WebRTC scaling?"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              required
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Category
              </label>
              <select
                value={postCategory}
                onChange={(e) => setPostCategory(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 bg-white focus:outline-none focus:ring-1 focus:ring-brand-500"
              >
                <option value="general">General</option>
                <option value="programming">Programming & Architecture</option>
                <option value="ai-ml">AI / Machine Learning</option>
                <option value="career">Career & Mentorship</option>
                <option value="collaboration">Collaboration & Study Groups</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Discussion Content
              </label>
              <textarea
                rows={5}
                required
                placeholder="Describe your question, background context, or problem in detail..."
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <Input
              label="Tags (Comma-separated)"
              placeholder="webrtc, nodejs, scaling"
              value={postTags}
              onChange={(e) => setPostTags(e.target.value)}
            />

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsNewPostModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={createPostMutation.isPending}
              >
                Publish Topic
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL 3: SHARE LEARNING RESOURCE */}
      {isNewResourceModalOpen && (
        <Modal
          isOpen={isNewResourceModalOpen}
          onClose={() => setIsNewResourceModalOpen(false)}
          title="Share Learning Resource or Cheat Sheet"
          description="Contribute documentation, code guides, or notes with peer learners"
          maxWidth="lg"
        >
          <form onSubmit={handleShareResourceSubmit} className="space-y-4 text-slate-800">
            <Input
              label="Resource Title"
              placeholder="e.g. Complete System Design Architecture Guide"
              value={resourceTitle}
              onChange={(e) => setResourceTitle(e.target.value)}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Category
                </label>
                <select
                  value={resourceCat}
                  onChange={(e) => setResourceCat(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 bg-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                >
                  <option value="programming">Programming</option>
                  <option value="ai-ml">AI / ML</option>
                  <option value="design">Design</option>
                  <option value="career">Career</option>
                  <option value="notes">Notes & Study Guides</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Resource Type
                </label>
                <select
                  value={resourceType}
                  onChange={(e) => setResourceType(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 bg-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                >
                  <option value="cheatsheet">Cheatsheet</option>
                  <option value="document">Document / PDF</option>
                  <option value="code">Code Repository</option>
                  <option value="link">External Resource Link</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Description
              </label>
              <textarea
                rows={3}
                required
                placeholder="What does this resource cover?"
                value={resourceDesc}
                onChange={(e) => setResourceDesc(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            {/* File Upload or External URL */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Upload File (Firebase Storage) or Provide Link
              </label>
              <input
                type="file"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
              />
              <Input
                placeholder="Or external URL (e.g. GitHub repo or Docs link)"
                value={resourceExtUrl}
                onChange={(e) => setResourceExtUrl(e.target.value)}
              />
            </div>

            <Input
              label="Keywords & Tags"
              placeholder="architecture, cloud, docker"
              value={resourceTags}
              onChange={(e) => setResourceTags(e.target.value)}
            />

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsNewResourceModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="credit"
                size="md"
                isLoading={isUploadingFile || createResourceMutation.isPending}
              >
                Publish Resource
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
