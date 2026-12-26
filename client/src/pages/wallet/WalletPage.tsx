import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Coins,
  ArrowUpRight,
  ArrowDownLeft,
  Lock,
  Clock,
  ShieldCheck,
  Filter,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  TrendingUp,
  RefreshCw
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { TopUpCreditsModal } from '../../components/wallet/TopUpCreditsModal';

export const WalletPage: React.FC = () => {
  const { user, wallet: contextWallet } = useAuth();
  const [selectedType, setSelectedType] = useState('all');
  const [page, setPage] = useState(1);
  const [isTopUpModalOpen, setIsTopUpModalOpen] = useState(false);

  // Fetch Wallet Data
  const { data: walletData, isLoading: isWalletLoading, refetch: refetchWallet, isRefetching } = useQuery({
    queryKey: ['wallet-info'],
    queryFn: async () => {
      const res = await api.get('/wallet');
      return res.data?.data;
    },
    enabled: !!user,
  });

  // Fetch Transactions
  const { data: txData, isLoading: isTxLoading } = useQuery({
    queryKey: ['wallet-transactions', page, selectedType],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', '10');
      if (selectedType !== 'all') params.append('type', selectedType);

      const res = await api.get(`/wallet/transactions?${params.toString()}`);
      return res.data;
    },
    enabled: !!user,
  });

  const wallet = walletData || contextWallet || {
    balance: 50,
    earnedTotal: 50,
    spentTotal: 0,
    pendingEscrow: 0,
  };

  const transactions = txData?.data || [];
  const meta = txData?.meta || { total: 0, totalPages: 1 };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFDE59] border-2 border-black text-black text-xs font-black shadow-[2px_2px_0px_0px_#000]">
            <Coins className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Closed-Loop Peer Credit Economy</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-black tracking-tight">
            Credit Wallet & Audit Ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 font-medium">
            Track your available credits, locked escrow balances, and immutable transaction ledger.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => refetchWallet()}
            disabled={isRefetching}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border-2 border-black text-black text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#FAF8F5] active:translate-x-[1px] active:translate-y-[1px] transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setIsTopUpModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFDE59] border-2 border-black text-black text-xs font-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#ffe680] active:translate-x-[1px] active:translate-y-[1px] transition-all"
          >
            <Coins className="w-4 h-4 stroke-[2.5]" />
            <span>Top Up Credits</span>
          </button>

          <Link to="/explore">
            <button
              type="button"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-white border-2 border-black text-xs font-black shadow-[3px_3px_0px_0px_#000] hover:bg-slate-800 active:translate-x-[1px] active:translate-y-[1px] transition-all"
            >
              <span>Spend Credits</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </Link>
        </div>
      </div>

      {/* Credit Balance Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Main Available Balance Card */}
        <div className="rounded-2xl bg-[#FFDE59] border-2 border-black text-black p-6 shadow-[4px_4px_0px_0px_#000] flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-black">
              Available Balance
            </span>
            <div className="p-2 rounded-xl bg-white border-2 border-black shadow-[1px_1px_0px_0px_#000]">
              <Coins className="w-5 h-5 text-black stroke-[2.5]" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black">{wallet.balance.toLocaleString()}</span>
              <span className="text-xs font-black uppercase tracking-wider text-black">
                Credits
              </span>
            </div>
            <p className="text-[11px] font-bold text-black mt-1">Ready to book 1-on-1 sessions</p>
          </div>
        </div>

        {/* Escrow Locked Card */}
        <div className="rounded-2xl bg-white border-2 border-black p-6 shadow-[4px_4px_0px_0px_#000] flex flex-col justify-between space-y-4 text-black">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-700 uppercase tracking-wider">
              In Escrow (Locked)
            </span>
            <div className="p-2 rounded-xl bg-amber-100 border-2 border-black shadow-[1px_1px_0px_0px_#000]">
              <Lock className="w-4 h-4 text-black stroke-[2.5]" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-black">
                {wallet.pendingEscrow?.toLocaleString() || 0}
              </span>
              <span className="text-xs font-black uppercase text-slate-600">Credits</span>
            </div>
            <p className="text-[11px] font-bold text-slate-600 mt-1">Held until sessions complete</p>
          </div>
        </div>

        {/* Lifetime Earned Card */}
        <div className="rounded-2xl bg-white border-2 border-black p-6 shadow-[4px_4px_0px_0px_#000] flex flex-col justify-between space-y-4 text-black">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-700 uppercase tracking-wider">
              Lifetime Earned
            </span>
            <div className="p-2 rounded-xl bg-emerald-100 border-2 border-black shadow-[1px_1px_0px_0px_#000]">
              <ArrowDownLeft className="w-4 h-4 text-black stroke-[2.5]" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-black">
                {wallet.earnedTotal?.toLocaleString() || 50}
              </span>
              <span className="text-xs font-black uppercase text-slate-600">Credits</span>
            </div>
            <p className="text-[11px] font-bold text-slate-600 mt-1">From teaching & signup bonus</p>
          </div>
        </div>

        {/* Lifetime Spent Card */}
        <div className="rounded-2xl bg-white border-2 border-black p-6 shadow-[4px_4px_0px_0px_#000] flex flex-col justify-between space-y-4 text-black">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-700 uppercase tracking-wider">
              Lifetime Spent
            </span>
            <div className="p-2 rounded-xl bg-sky-100 border-2 border-black shadow-[1px_1px_0px_0px_#000]">
              <ArrowUpRight className="w-4 h-4 text-black stroke-[2.5]" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-black">
                {wallet.spentTotal?.toLocaleString() || 0}
              </span>
              <span className="text-xs font-black uppercase text-slate-600">Credits</span>
            </div>
            <p className="text-[11px] font-bold text-slate-600 mt-1">Invested in learning sessions</p>
          </div>
        </div>
      </div>

      {/* Credit Economy Explainer Banner */}
      <div className="rounded-2xl bg-[#FAF8F5] border-2 border-black p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-[4px_4px_0px_0px_#000]">
        <div className="flex items-start gap-3.5">
          <div className="p-2 rounded-xl bg-[#FFDE59] border-2 border-black text-black shadow-[1px_1px_0px_0px_#000] mt-0.5">
            <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div className="space-y-1 max-w-2xl">
            <h4 className="text-xs font-black uppercase tracking-wider text-black">
              Closed-Loop Credit Escrow Guarantee
            </h4>
            <p className="text-xs text-slate-700 font-medium leading-relaxed">
              When you book a session, credits are placed into secure escrow. They are only released to the mentor once you confirm completion in the live room. If a session is cancelled, your credits are automatically refunded in full.
            </p>
          </div>
        </div>

        <Link to="/profile">
          <button
            type="button"
            className="px-4 py-2 bg-white border-2 border-black text-black text-xs font-black rounded-xl shadow-[2px_2px_0px_0px_#000] hover:bg-[#FFDE59] whitespace-nowrap active:translate-x-[1px] active:translate-y-[1px] transition-all"
          >
            Teach to Earn Credits
          </button>
        </Link>
      </div>

      {/* Transaction History Ledger Card */}
      <div className="rounded-2xl border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000] overflow-hidden">
        <div className="p-6 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-black">
          <div>
            <h3 className="text-base font-black text-black">Transaction Ledger</h3>
            <p className="text-xs text-slate-600 font-medium">Comprehensive audit record of all credit movements</p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {[
              { id: 'all', label: 'All' },
              { id: 'welcome_bonus', label: 'Welcome Bonus' },
              { id: 'session_escrow', label: 'Escrow Holds' },
              { id: 'session_payout', label: 'Payouts' },
              { id: 'session_refund', label: 'Refunds' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  setSelectedType(f.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all whitespace-nowrap ${
                  selectedType === f.id
                    ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_#000]'
                    : 'bg-[#FAF8F5] text-black border-black hover:bg-[#FFDE59]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          {isTxLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : transactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-black font-black uppercase text-[11px] border-b-2 border-black">
                  <tr>
                    <th className="py-3 px-6">Date & Time</th>
                    <th className="py-3 px-6">Type</th>
                    <th className="py-3 px-6">Description</th>
                    <th className="py-3 px-6 text-right">Amount</th>
                    <th className="py-3 px-6 text-right">Balance After</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {transactions.map((tx: any) => {
                    const isPositive = tx.amount > 0;
                    return (
                      <tr key={tx._id} className="hover:bg-[#FAF8F5] transition-colors">
                        <td className="py-3.5 px-6 font-bold text-slate-800 whitespace-nowrap">
                          {new Date(tx.createdAt).toLocaleDateString()}{' '}
                          <span className="text-[10px] text-slate-500 font-mono">
                            {new Date(tx.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border border-black shadow-[1px_1px_0px_0px_#000] ${
                              tx.type === 'welcome_bonus' || tx.type === 'session_payout'
                                ? 'bg-emerald-200 text-black'
                                : tx.type === 'session_escrow'
                                ? 'bg-amber-200 text-black'
                                : 'bg-sky-200 text-black'
                            }`}
                          >
                            {tx.type.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-slate-800 font-medium max-w-xs truncate">
                          {tx.description}
                        </td>
                        <td
                          className={`py-3.5 px-6 text-right font-black whitespace-nowrap ${
                            isPositive ? 'text-emerald-700' : 'text-slate-800'
                          }`}
                        >
                          {isPositive ? `+${tx.amount}` : tx.amount} Credits
                        </td>
                        <td className="py-3.5 px-6 text-right font-black text-black whitespace-nowrap">
                          {tx.balanceAfter}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center space-y-2">
              <Coins className="w-8 h-8 text-black mx-auto stroke-[2]" />
              <h4 className="text-xs font-black text-black">No transactions recorded yet</h4>
              <p className="text-[11px] text-slate-600 font-medium">
                Book a session or conduct teaching to generate credit transactions.
              </p>
            </div>
          )}

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="p-4 border-t-2 border-black flex items-center justify-between text-xs font-bold text-slate-700">
              <span>
                Page {page} of {meta.totalPages} ({meta.total} total transactions)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 bg-white border-2 border-black rounded-lg text-xs font-black shadow-[1px_1px_0px_0px_#000] disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                  className="px-3 py-1.5 bg-white border-2 border-black rounded-lg text-xs font-black shadow-[1px_1px_0px_0px_#000] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Credit Top-Up Modal */}
      <TopUpCreditsModal
        isOpen={isTopUpModalOpen}
        onClose={() => setIsTopUpModalOpen(false)}
      />
    </div>
  );
};
