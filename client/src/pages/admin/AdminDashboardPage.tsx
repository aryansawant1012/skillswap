import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  Coins,
  Calendar,
  Activity,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Gift,
  Trash2,
  Server,
  Database,
  Cpu,
  ArrowRight,
  TrendingUp,
  Clock,
  MessageSquare,
  FileText,
  Star,
  Layers,
  ChevronRight,
  Lock,
  Eye
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../api/client';
import { Button } from '../../components/common/Button';
import { Avatar } from '../../components/common/Avatar';
import { Modal } from '../../components/common/Modal';

type AdminTab = 'analytics' | 'users' | 'sessions' | 'moderation' | 'diagnostics';

export const AdminDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [loading, setLoading] = useState<boolean>(true);

  // Platform Analytics State
  const [analytics, setAnalytics] = useState<any>(null);

  // Users Management State
  const [users, setUsers] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState<string>('');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('all');
  const [userStatusFilter, setUserStatusFilter] = useState<string>('all');
  const [usersTotal, setUsersTotal] = useState<number>(0);
  const [usersPage, setUsersPage] = useState<number>(1);

  // Selected User for Credit Grant Modal
  const [selectedUserForGrant, setSelectedUserForGrant] = useState<any>(null);
  const [grantAmount, setGrantAmount] = useState<number>(25);
  const [grantReason, setGrantReason] = useState<string>('Outstanding community contribution award');
  const [grantLoading, setGrantLoading] = useState<boolean>(false);

  // Sessions & Dispute Mediation State
  const [disputes, setDisputes] = useState<any[]>([]);
  const [selectedDispute, setSelectedDispute] = useState<any>(null);
  const [disputeDecision, setDisputeDecision] = useState<'refund_learner' | 'payout_mentor'>('refund_learner');
  const [disputeNotes, setDisputeNotes] = useState<string>('Arbitrated by administration.');
  const [disputeLoading, setDisputeLoading] = useState<boolean>(false);

  // Moderation Queue State
  const [moderationData, setModerationData] = useState<{ posts: any[]; reviews: any[]; resources: any[] }>({
    posts: [],
    reviews: [],
    resources: [],
  });

  // System Diagnostics State
  const [healthData, setHealthData] = useState<any>(null);

  // Fetch all administrative telemetry
  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, usersRes, disputesRes, moderationRes, healthRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get(`/admin/users?page=${usersPage}&search=${userSearch}&role=${userRoleFilter}&status=${userStatusFilter}`),
        api.get('/admin/disputes'),
        api.get('/admin/moderation'),
        api.get('/admin/health'),
      ]);

      setAnalytics(analyticsRes.data.data);
      setUsers(usersRes.data.data.users);
      setUsersTotal(usersRes.data.data.total);
      setDisputes(disputesRes.data.data);
      setModerationData(moderationRes.data.data);
      setHealthData(healthRes.data.health);
    } catch (err) {
      console.error('[Admin] Error fetching telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAllData();
    }
  }, [user, usersPage, userRoleFilter, userStatusFilter]);

  // Handle User Search filter debounced/on submit
  const handleSearchUsers = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.get(
        `/admin/users?page=1&search=${userSearch}&role=${userRoleFilter}&status=${userStatusFilter}`
      );
      setUsers(res.data.data.users);
      setUsersTotal(res.data.data.total);
      setUsersPage(1);
    } catch (err) {
      console.error('User search error:', err);
    }
  };

  // Toggle User Status (Suspend / Reactivate)
  const handleToggleUserStatus = async (targetUser: any) => {
    const newStatus = targetUser.status === 'active' ? 'suspended' : 'active';
    if (!confirm(`Are you sure you want to change status of ${targetUser.name} to ${newStatus}?`)) return;

    try {
      await api.patch(`/admin/users/${targetUser._id}/status`, { status: newStatus });
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? { ...u, status: newStatus } : u))
      );
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Failed to update user status.');
    }
  };

  // Update User Role
  const handleUpdateUserRole = async (targetUser: any, newRole: string) => {
    try {
      await api.patch(`/admin/users/${targetUser._id}/role`, { role: newRole });
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? { ...u, role: newRole } : u))
      );
    } catch (err) {
      console.error('Error updating role:', err);
      alert('Failed to update user role.');
    }
  };

  // Grant Bonus Credits
  const handleGrantCredits = async () => {
    if (!selectedUserForGrant || grantAmount <= 0) return;
    setGrantLoading(true);
    try {
      const res = await api.post(`/admin/users/${selectedUserForGrant._id}/credit-grant`, {
        amount: grantAmount,
        reason: grantReason,
      });
      alert(`Successfully awarded ${grantAmount} credits to ${selectedUserForGrant.name}!`);
      setUsers((prev) =>
        prev.map((u) =>
          u._id === selectedUserForGrant._id
            ? { ...u, wallet: { ...u.wallet, balance: res.data.wallet.balance } }
            : u
        )
      );
      setSelectedUserForGrant(null);
      setGrantAmount(25);
    } catch (err) {
      console.error('Grant credit error:', err);
      alert('Failed to grant credits.');
    } finally {
      setGrantLoading(false);
    }
  };

  // Resolve Dispute
  const handleResolveDispute = async () => {
    if (!selectedDispute) return;
    setDisputeLoading(true);
    try {
      await api.patch(`/admin/disputes/${selectedDispute._id}/resolve`, {
        decision: disputeDecision,
        resolutionNotes: disputeNotes,
      });
      alert(`Dispute settled: ${disputeDecision === 'refund_learner' ? 'Refunded to learner' : 'Paid out to mentor'}`);
      setDisputes((prev) => prev.filter((d) => d._id !== selectedDispute._id));
      setSelectedDispute(null);
      fetchAllData();
    } catch (err) {
      console.error('Dispute resolution error:', err);
      alert('Failed to resolve dispute.');
    } finally {
      setDisputeLoading(false);
    }
  };

  // Content Takedown
  const handleDeleteContent = async (contentType: 'post' | 'reply' | 'resource' | 'review', id: string) => {
    if (!confirm(`Are you sure you want to permanently delete this ${contentType}?`)) return;
    try {
      await api.delete('/admin/moderation', { data: { contentType, id } });
      alert(`${contentType} successfully removed.`);
      if (contentType === 'post') {
        setModerationData((prev) => ({ ...prev, posts: prev.posts.filter((p) => p._id !== id) }));
      } else if (contentType === 'resource') {
        setModerationData((prev) => ({ ...prev, resources: prev.resources.filter((r) => r._id !== id) }));
      } else if (contentType === 'review') {
        setModerationData((prev) => ({ ...prev, reviews: prev.reviews.filter((r) => r._id !== id) }));
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to remove content.');
    }
  };

  // Guard: Not an administrator
  if (user && user.role !== 'admin') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Restricted Administration Area</h2>
          <p className="text-sm text-slate-500 mt-2">
            You are logged in as a <strong>{user.role}</strong>. Administrative access is restricted to verified system operators.
          </p>
          <div className="mt-6 flex justify-center">
            <Button onClick={() => navigate('/dashboard')} className="bg-brand-600 text-white">
              Return to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      {/* Top Admin Header Bar */}
      <div className="bg-slate-900 text-white border-b border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-3">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                Root Administration Console
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <h1 className="text-3xl font-extrabold text-white">Platform Command & Governance</h1>
              <p className="text-sm text-slate-400 mt-1">
                Real-time telemetry, user management, credit escrow mediation, and infrastructure health.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {healthData && (
                <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700 text-xs text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>MongoDB {healthData.database?.latencyMs}ms</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-emerald-400 font-semibold">FastAPI {healthData.aiMicroservice?.status}</span>
                </div>
              )}
              <Button
                size="sm"
                variant="secondary"
                onClick={fetchAllData}
                isLoading={loading}
                className="bg-slate-800 hover:bg-slate-700 text-white border-slate-700 text-xs"
              >
                <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                Sync Telemetry
              </Button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-8 flex flex-wrap gap-2 border-t border-slate-800 pt-4">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'analytics'
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Activity className="w-4 h-4" />
              Analytics & Categories
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'users'
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Users className="w-4 h-4" />
              User Governance ({usersTotal})
            </button>
            <button
              onClick={() => setActiveTab('sessions')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all relative ${
                activeTab === 'sessions'
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Escrow & Disputes
              {disputes.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping absolute top-2 right-2" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('moderation')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'moderation'
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              Content Moderation
            </button>
            <button
              onClick={() => setActiveTab('diagnostics')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'diagnostics'
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Server className="w-4 h-4" />
              Diagnostics & Health
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Executive Top KPI Cards */}
        {analytics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Card 1: Users */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Registered Users</span>
                <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-3xl font-extrabold text-slate-900">{analytics.users.total}</span>
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                <span className="px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 font-semibold">
                  {analytics.users.mentors} Mentors
                </span>
                <span>•</span>
                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                  {analytics.users.learners} Learners
                </span>
              </div>
            </div>

            {/* Card 2: Economy */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Credit Economy</span>
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Coins className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-3xl font-extrabold text-slate-900">{analytics.economy.totalInCirculation}</span>
                <span className="text-xs text-slate-500 ml-1">credits in circulation</span>
              </div>
              <div className="mt-2 text-xs text-slate-500 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>{analytics.economy.lockedInEscrow} locked in active escrow</span>
              </div>
            </div>

            {/* Card 3: Mentorship Sessions */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Mentorship Hours</span>
                <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-3xl font-extrabold text-slate-900">{analytics.sessions.totalHoursTaught}</span>
                <span className="text-xs text-slate-500 ml-1">hours delivered</span>
              </div>
              <div className="mt-2 text-xs text-slate-500">
                <span>{analytics.sessions.completed} completed • {analytics.sessions.activeOrScheduled} upcoming</span>
              </div>
            </div>

            {/* Card 4: Community Content */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Community Pulse</span>
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-3xl font-extrabold text-slate-900">{analytics.community.discussions}</span>
                <span className="text-xs text-slate-500 ml-1">discussions</span>
              </div>
              <div className="mt-2 text-xs text-slate-500">
                <span>{analytics.community.resources} shared resources • {analytics.community.reviews} reviews</span>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 1: ANALYTICS & CATEGORY DISTRIBUTION                  */}
        {/* ========================================================= */}
        {activeTab === 'analytics' && analytics && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Category Breakdown */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
                <Layers className="w-4 h-4 text-brand-600" />
                Skill Categories Distribution
              </h3>
              {analytics.categoryDistribution.length > 0 ? (
                <div className="space-y-4">
                  {analytics.categoryDistribution.map((cat: any, idx: number) => {
                    const pct = Math.round((cat.count / (analytics.categoryDistribution.reduce((a: number, b: any) => a + b.count, 0) || 1)) * 100);
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-slate-700">
                          <span>{cat.category}</span>
                          <span>{cat.count} listings ({pct}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-brand-600 h-2 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-xs text-slate-400">
                  No published skills recorded yet.
                </div>
              )}
            </div>

            {/* Recent Audit Ledger Ticker */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
                <Activity className="w-4 h-4 text-emerald-600" />
                Recent Transaction Audit Ledger
              </h3>
              <div className="space-y-3">
                {analytics.recentActivity && analytics.recentActivity.length > 0 ? (
                  analytics.recentActivity.map((tx: any) => (
                    <div
                      key={tx._id}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <Avatar name={tx.user?.name || 'User'} src={tx.user?.avatar} size="sm" />
                        <div>
                          <div className="font-semibold text-slate-800">{tx.user?.name || 'System User'}</div>
                          <div className="text-slate-400 text-[11px] line-clamp-1">{tx.description}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span
                          className={`font-bold ${
                            tx.amount > 0 ? 'text-emerald-600' : 'text-slate-700'
                          }`}
                        >
                          {tx.amount > 0 ? `+${tx.amount}` : tx.amount} credits
                        </span>
                        <div className="text-[10px] text-slate-400 capitalize">{tx.type.replace('_', ' ')}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-xs text-slate-400">No transactions recorded yet.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: USER GOVERNANCE                                   */}
        {/* ========================================================= */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            {/* Filter Bar */}
            <div className="p-4 sm:p-6 border-b border-slate-200/80 bg-slate-50/50 flex flex-col sm:flex-row gap-4 items-center justify-between">
              <form onSubmit={handleSearchUsers} className="w-full sm:w-80 flex items-center gap-2">
                <div className="relative w-full">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <Button type="submit" size="sm" className="shrink-0 text-xs">
                  Search
                </Button>
              </form>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                >
                  <option value="all">All Roles</option>
                  <option value="learner">Learners</option>
                  <option value="mentor">Mentors</option>
                  <option value="admin">Administrators</option>
                </select>

                <select
                  value={userStatusFilter}
                  onChange={(e) => setUserStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            {/* Users Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5">User</th>
                    <th className="px-6 py-3.5">Role</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Wallet Balance</th>
                    <th className="px-6 py-3.5">Scholar Rank</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={u.name} src={u.avatar} size="sm" />
                          <div>
                            <div className="font-bold text-slate-900">{u.name}</div>
                            <div className="text-slate-400 text-[11px]">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={u.role}
                          onChange={(e) => handleUpdateUserRole(u, e.target.value)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                            u.role === 'admin'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : u.role === 'mentor'
                              ? 'bg-brand-50 text-brand-700 border-brand-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          <option value="learner">Learner</option>
                          <option value="mentor">Mentor</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            u.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {u.status === 'active' ? (
                            <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                          ) : (
                            <XCircle className="w-3 h-3 mr-1 text-rose-600" />
                          )}
                          {u.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-900">
                        {u.wallet?.balance ?? 0}{' '}
                        <span className="text-slate-400 font-normal">credits</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-0.5 rounded-md bg-violet-50 text-violet-700 border border-violet-200 text-xs font-medium">
                          Lvl {u.level ?? 1} {u.levelTitle || 'Novice'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedUserForGrant(u)}
                            className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                            title="Award Bonus Credits"
                          >
                            <Gift className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleUserStatus(u)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              u.status === 'active'
                                ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                            title={u.status === 'active' ? 'Suspend Account' : 'Reactivate Account'}
                          >
                            {u.status === 'active' ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: SESSIONS & ESCROW DISPUTE ARBITRATION               */}
        {/* ========================================================= */}
        {activeTab === 'sessions' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    Session Disputes & Escrow Holds ({disputes.length})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Sessions flagged with disputes hold credit transactions until resolved by platform administration.
                  </p>
                </div>
              </div>

              {disputes.length > 0 ? (
                <div className="space-y-4">
                  {disputes.map((d) => (
                    <div
                      key={d._id}
                      className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            Session #{d._id.slice(-6)}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                            Disputed Escrow ({d.creditAmount} credits)
                          </span>
                        </div>
                        <div className="text-xs text-slate-600">
                          <strong>Mentor:</strong> {d.mentor?.name} ({d.mentor?.email}) •{' '}
                          <strong>Learner:</strong> {d.learner?.name} ({d.learner?.email})
                        </div>
                        <div className="text-xs text-slate-500 italic">
                          Dispute notes: "{d.notes || 'No description provided'}"
                        </div>
                      </div>

                      <Button
                        size="sm"
                        onClick={() => setSelectedDispute(d)}
                        className="bg-amber-600 hover:bg-amber-700 text-white text-xs shrink-0"
                      >
                        Arbitrate Dispute
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 text-xs text-slate-400 flex flex-col items-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                  <span>Zero active disputes. All peer sessions and credit escrows operating cleanly!</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: CONTENT MODERATION HUB                             */}
        {/* ========================================================= */}
        {activeTab === 'moderation' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
              <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                Community Content Moderation & Takedown Queue
              </h3>

              <div className="space-y-6">
                {/* Forum Posts */}
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Recent Forum Discussions ({moderationData.posts.length})
                  </h4>
                  <div className="space-y-2">
                    {moderationData.posts.map((post) => (
                      <div
                        key={post._id}
                        className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/60 text-xs"
                      >
                        <div>
                          <div className="font-bold text-slate-900">{post.title}</div>
                          <div className="text-slate-500 line-clamp-1">{post.content}</div>
                          <div className="text-[10px] text-slate-400 mt-1">
                            By {post.author?.name} in <span className="font-semibold">{post.category}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteContent('post', post._id)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors shrink-0 ml-4"
                          title="Takedown post"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Resources */}
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Recent Learning Resources ({moderationData.resources.length})
                  </h4>
                  <div className="space-y-2">
                    {moderationData.resources.map((res) => (
                      <div
                        key={res._id}
                        className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/60 text-xs"
                      >
                        <div>
                          <div className="font-bold text-slate-900">{res.title}</div>
                          <div className="text-slate-500 line-clamp-1">{res.description}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteContent('resource', res._id)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors shrink-0 ml-4"
                          title="Takedown resource"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: SYSTEM DIAGNOSTICS & HEALTH                         */}
        {/* ========================================================= */}
        {activeTab === 'diagnostics' && healthData && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Gateway Diagnostics */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
                <Server className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">API Gateway Service</h3>
              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">Status</span>
                  <span className="font-bold text-emerald-600 capitalize">{healthData.gateway.status}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">Uptime</span>
                  <span className="font-bold text-slate-800">{Math.floor(healthData.gateway.uptimeSeconds / 60)} minutes</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">Memory RSS</span>
                  <span className="font-bold text-slate-800">{healthData.gateway.memoryRssMB} MB</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Node Runtime</span>
                  <span className="font-bold text-slate-800">{healthData.gateway.nodeVersion}</span>
                </div>
              </div>
            </div>

            {/* Database Diagnostics */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">MongoDB Database</h3>
              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">Connection</span>
                  <span className="font-bold text-emerald-600 capitalize">{healthData.database.status}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">Ping Latency</span>
                  <span className="font-bold text-slate-800">{healthData.database.latencyMs} ms</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Database Name</span>
                  <span className="font-bold text-slate-800">{healthData.database.dbName}</span>
                </div>
              </div>
            </div>

            {/* AI Microservice Diagnostics */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mb-4">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">FastAPI AI Microservice</h3>
              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">Service Status</span>
                  <span className="font-bold text-emerald-600 capitalize">{healthData.aiMicroservice.status}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">Inference Latency</span>
                  <span className="font-bold text-slate-800">{healthData.aiMicroservice.latencyMs} ms</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Internal URL</span>
                  <span className="font-mono text-[11px] text-slate-600">{healthData.aiMicroservice.url}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* MODAL: GRANT BONUS CREDITS                                */}
      {/* ========================================================= */}
      {selectedUserForGrant && (
        <Modal
          isOpen={!!selectedUserForGrant}
          onClose={() => setSelectedUserForGrant(null)}
          title={`Award Bonus Credits to ${selectedUserForGrant.name}`}
        >
          <div className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Credit Amount
              </label>
              <input
                type="number"
                min="5"
                max="500"
                step="5"
                value={grantAmount}
                onChange={(e) => setGrantAmount(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 p-2.5 text-sm font-bold text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Administrative Reason / Audit Note
              </label>
              <input
                type="text"
                value={grantReason}
                onChange={(e) => setGrantReason(e.target.value)}
                placeholder="e.g. Community contribution award"
                className="w-full rounded-xl border border-slate-300 p-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="secondary" onClick={() => setSelectedUserForGrant(null)}>
                Cancel
              </Button>
              <Button
                onClick={handleGrantCredits}
                isLoading={grantLoading}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                Award {grantAmount} Credits
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ========================================================= */}
      {/* MODAL: ARBITRATE DISPUTE                                  */}
      {/* ========================================================= */}
      {selectedDispute && (
        <Modal
          isOpen={!!selectedDispute}
          onClose={() => setSelectedDispute(null)}
          title={`Dispute Arbitration - Session #${selectedDispute._id.slice(-6)}`}
        >
          <div className="space-y-4 pt-2">
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900">
              <strong>Escrow Stake:</strong> {selectedDispute.creditAmount} credits
              <div className="mt-1">
                <strong>Mentor:</strong> {selectedDispute.mentor?.name} • <strong>Learner:</strong> {selectedDispute.learner?.name}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                Arbitration Decision
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDisputeDecision('refund_learner')}
                  className={`p-3 rounded-xl border text-xs font-bold text-left transition-all ${
                    disputeDecision === 'refund_learner'
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Refund Learner
                  <span className="block text-[10px] font-normal text-slate-500 mt-1">
                    Return escrow credits to learner wallet
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setDisputeDecision('payout_mentor')}
                  className={`p-3 rounded-xl border text-xs font-bold text-left transition-all ${
                    disputeDecision === 'payout_mentor'
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Pay Mentor
                  <span className="block text-[10px] font-normal text-slate-500 mt-1">
                    Release escrow credits to mentor wallet
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Resolution Notes
              </label>
              <textarea
                rows={3}
                value={disputeNotes}
                onChange={(e) => setDisputeNotes(e.target.value)}
                placeholder="Explain arbitration rationale to participants..."
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="secondary" onClick={() => setSelectedDispute(null)}>
                Cancel
              </Button>
              <Button
                onClick={handleResolveDispute}
                isLoading={disputeLoading}
                className="bg-brand-600 hover:bg-brand-700 text-white"
              >
                Execute Settlement
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AdminDashboardPage;
