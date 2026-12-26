import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Coins,
  Sparkles,
  CreditCard,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Zap,
  ArrowRight,
  Lock,
  Star,
  Check
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { CreditPackage } from '../../types/certificate';

interface TopUpCreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const TopUpCreditsModal: React.FC<TopUpCreditsModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { refreshUser } = useAuth();
  const queryClient = useQueryClient();

  const [selectedPkgId, setSelectedPkgId] = useState<string>('scholar');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [successData, setSuccessData] = useState<{ credits: number; priceInr: number } | null>(null);

  // Form mock states
  const [cardNumber, setCardNumber] = useState('6070 •••• •••• 9123 (RuPay Platinum)');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvc, setCardCvc] = useState('888');
  const [upiId, setUpiId] = useState('aryan@okaxis');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  // Fetch available packages
  const { data: packages = [] } = useQuery<CreditPackage[]>({
    queryKey: ['credit-packages'],
    queryFn: async () => {
      const res = await api.get('/wallet/packages');
      return res.data?.data?.packages || [];
    },
    enabled: isOpen,
  });

  const selectedPkg = packages.find((p) => p.id === selectedPkgId) || packages[1];

  const topUpMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/wallet/topup', {
        packageId: selectedPkgId,
        paymentMethod,
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['wallet-info'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-transactions'] });
      refreshUser();
      setSuccessData({
        credits: data.data.addedCredits,
        priceInr: data.data.priceChargedInr || (selectedPkg?.priceInr ?? 999),
      });
      if (onSuccess) onSuccess();
    },
  });

  const handlePay = async () => {
    setIsProcessing(true);
    // Simulate real gateway latency
    setTimeout(async () => {
      try {
        await topUpMutation.mutateAsync();
      } catch (err) {
        console.error('Payment error:', err);
      } finally {
        setIsProcessing(false);
      }
    }, 1200);
  };

  const handleClose = () => {
    setSuccessData(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={successData ? 'Payment Successful!' : 'Top Up SkillSwap Credits'}
      description={
        successData
          ? 'Your credits have been securely credited to your SkillSwap wallet.'
          : 'Purchase credits via Instant UPI, RuPay cards, or Net Banking for peer mentorship sessions.'
      }
      maxWidth="2xl"
    >
      {successData ? (
        <div className="py-6 flex flex-col items-center text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-lg animate-bounce">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900">
              +{successData.credits} Credits Added!
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Payment of ₹{successData.priceInr.toLocaleString('en-IN')} processed securely via {paymentMethod.toUpperCase()} gateway.
            </p>
          </div>

          <div className="w-full rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 space-y-2">
            <div className="flex justify-between">
              <span>Deposit Timestamp:</span>
              <span className="font-semibold text-slate-800">{new Date().toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span>Status:</span>
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Instant Delivery Verified (UPI Idempotent)
              </span>
            </div>
          </div>

          <Button variant="primary" className="w-full mt-2" onClick={handleClose}>
            Done & Return to Wallet
          </Button>
        </div>
      ) : (
        <div className="space-y-6 pt-2">
          {/* Packages Grid */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-3">
              Select Credit Package (INR)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {packages.map((pkg) => {
                const isSelected = pkg.id === selectedPkgId;
                return (
                  <div
                    key={pkg.id}
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className={`relative cursor-pointer rounded-2xl border p-4 transition-all duration-200 ${
                      isSelected
                        ? 'border-brand-600 bg-brand-50/50 shadow-md ring-2 ring-brand-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                    }`}
                  >
                    {pkg.badge && (
                      <span className="absolute -top-2.5 right-3 text-[10px] font-bold uppercase tracking-wider bg-brand-600 text-white px-2 py-0.5 rounded-full shadow-sm">
                        {pkg.badge}
                      </span>
                    )}
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{pkg.name}</h4>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-2xl font-black text-slate-900">{pkg.totalCredits}</span>
                          <span className="text-xs font-semibold uppercase text-brand-600">Credits</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-black text-slate-900">₹{pkg.priceInr.toLocaleString('en-IN')}</div>
                        <div className="text-[11px] text-slate-400 font-mono">${pkg.priceUsd.toFixed(2)} USD</div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                      {pkg.description}
                    </p>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <span>{pkg.bonusCredits > 0 ? `+${pkg.bonusCredits} Bonus Credits` : 'Standard'}</span>
                      <span className="font-semibold text-brand-700">₹{(pkg.priceInr / pkg.totalCredits).toFixed(1)}/credit</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2">
              Payment Gateway Method (India)
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                  paymentMethod === 'upi'
                    ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <QrCode className="w-4 h-4 text-emerald-600" /> Instant UPI
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                  paymentMethod === 'card'
                    ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CreditCard className="w-4 h-4" /> RuPay / Cards
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('netbanking')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                  paymentMethod === 'netbanking'
                    ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Zap className="w-4 h-4 text-amber-500" /> Net Banking
              </button>
            </div>
          </div>

          {/* Payment Details Preview */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
            {paymentMethod === 'upi' ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="font-semibold">UPI ID (VPA):</span>
                  <span className="font-mono text-slate-900 bg-slate-200/70 px-2 py-0.5 rounded">{upiId}</span>
                </div>
                <p className="text-[11px] text-slate-500">Supports Google Pay, PhonePe, Paytm, and BHIM UPI.</p>
              </div>
            ) : paymentMethod === 'card' ? (
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs text-slate-600">
                  <span className="font-semibold">Card Number:</span>
                  <span className="font-mono text-slate-900 bg-slate-200/70 px-2 py-0.5 rounded">
                    {cardNumber}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-600">
                  <span>Expiry / CVC:</span>
                  <span className="font-mono text-slate-700">{cardExpiry} • CVC {cardCvc}</span>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Selected Bank:</span>
                  <select
                    className="border border-slate-300 rounded px-2 py-1 text-xs bg-white font-medium"
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                  >
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="State Bank of India">State Bank of India (SBI)</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="Axis Bank">Axis Bank</option>
                  </select>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
                <ShieldCheck className="w-4 h-4" /> 256-Bit SSL Encrypted Indian Gateway
              </span>
              <span className="font-bold text-slate-900">
                Total: ₹{selectedPkg?.priceInr?.toLocaleString('en-IN') || '999'}
              </span>
            </div>
          </div>

          {/* Action Button */}
          <Button
            variant="primary"
            className="w-full py-3 text-sm font-bold flex items-center justify-center gap-2 shadow-credit-glow"
            disabled={isProcessing}
            onClick={handlePay}
          >
            {isProcessing ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                Processing Secure Payment...
              </span>
            ) : (
              <>
                <Coins className="w-4 h-4" /> Pay ₹{selectedPkg?.priceInr?.toLocaleString('en-IN') || '999'} & Get {selectedPkg?.totalCredits || 65} Credits
              </>
            )}
          </Button>
        </div>
      )}
    </Modal>
  );
};
