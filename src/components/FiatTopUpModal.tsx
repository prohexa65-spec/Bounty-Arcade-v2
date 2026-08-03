import React, { useState } from "react";
import { X, Coins, Gem, CreditCard, ShieldCheck } from "lucide-react";

interface FiatTopUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTopUp: (type: "coins" | "rubies", amount: number) => void;
}

export const FiatTopUpModal: React.FC<FiatTopUpModalProps> = ({
  isOpen,
  onClose,
  onTopUp,
}) => {
  const [selectedPkg, setSelectedPkg] = useState<{
    id: string;
    type: "coins" | "rubies";
    amount: number;
    price: string;
    label: string;
  }>({
    id: "coins_1k",
    type: "coins",
    amount: 1000,
    price: "$1.99",
    label: "Starter Coin Pouch",
  });

  const [processing, setProcessing] = useState(false);

  if (!isOpen) return null;

  const packages = [
    { id: "coins_1k", type: "coins" as const, amount: 1000, price: "$1.99", label: "Starter Coin Pouch", emoji: "🪙" },
    { id: "coins_5k", type: "coins" as const, amount: 5000, price: "$7.99", label: "Arcade Coin Chest", emoji: "💰" },
    { id: "coins_20k", type: "coins" as const, amount: 20000, price: "$24.99", label: "Vault of Gold", emoji: "👑" },
    { id: "rubies_50", type: "rubies" as const, amount: 50, price: "$2.99", label: "Handful of Rubies", emoji: "💎" },
    { id: "rubies_200", type: "rubies" as const, amount: 200, price: "$9.99", label: "Ruby Hoard", emoji: "✨" },
    { id: "rubies_1000", type: "rubies" as const, amount: 1000, price: "$39.99", label: "Imperial Ruby Cache", emoji: "💖" },
  ];

  const handleCheckout = () => {
    setProcessing(true);
    setTimeout(() => {
      onTopUp(selectedPkg.type, selectedPkg.amount);
      setProcessing(false);
      alert(`Payment Successful! ${selectedPkg.amount} ${selectedPkg.type === "coins" ? "🪙 Coins" : "💎 Rubies"} added to your wallet!`);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-white text-lg">Top Up Arcade Currency</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Package Selector Grid */}
        <div className="grid grid-cols-2 gap-3">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              onClick={() => setSelectedPkg(pkg)}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between space-y-2 ${
                selectedPkg.id === pkg.id
                  ? "bg-amber-500/10 border-amber-400 shadow-md shadow-amber-500/10"
                  : "bg-slate-950 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl">{pkg.emoji}</span>
                <span className="font-extrabold text-white text-sm">{pkg.price}</span>
              </div>
              <div>
                <div className="font-bold text-slate-200 text-xs">{pkg.label}</div>
                <div className="text-amber-400 font-black text-sm">
                  +{pkg.amount.toLocaleString()} {pkg.type === "coins" ? "Coins" : "Rubies"}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Simulated Checkout Button */}
        <div className="space-y-3 pt-2">
          <div className="text-xs text-slate-400 flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span>Selected Package: <strong>{selectedPkg.label}</strong></span>
            <span className="text-amber-400 font-black">{selectedPkg.price}</span>
          </div>

          <button
            onClick={handleCheckout}
            disabled={processing}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {processing ? (
              <span>Processing Secure Checkout...</span>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Simulate Fiat Purchase ({selectedPkg.price})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
