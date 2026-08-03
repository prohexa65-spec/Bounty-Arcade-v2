import React, { useState } from "react";
import { Game, UserProfile, Transaction } from "../types";
import { Shield, ShieldAlert, Coins, Gem, Users, Trash2, CheckCircle, RefreshCw, Lock } from "lucide-react";

interface AdminPanelProps {
  userProfile: UserProfile | null;
  allGames: Game[];
  transactions: Transaction[];
  platformCutCoins: number;
  platformCutRubies: number;
  onUpdateUserCurrency: (email: string, currency: "coins" | "rubies", amount: number) => void;
  onModerateGame: (gameId: string, action: "verify" | "delete") => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  userProfile,
  allGames,
  transactions,
  platformCutCoins,
  platformCutRubies,
  onUpdateUserCurrency,
  onModerateGame,
}) => {
  const isAdmin = userProfile?.email?.toLowerCase() === "prohexa65@gmail.com";

  // Form states
  const [targetEmail, setTargetEmail] = useState("");
  const [currency, setCurrency] = useState<"coins" | "rubies">("coins");
  const [amount, setAmount] = useState(500);
  const [action, setAction] = useState<"add" | "remove">("add");

  if (!isAdmin) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-8 bg-slate-900 border border-red-500/30 rounded-2xl space-y-4">
        <div className="p-4 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
          <Lock className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-white">Secret Admin Access Restricted</h2>
        <p className="text-sm text-slate-300 max-w-md">
          This Secret Owner Panel is strictly restricted to <strong className="text-amber-400">prohexa65@gmail.com</strong>.
          Please sign in with the official owner account to manage platform revenue and user currencies.
        </p>
      </div>
    );
  }

  const handleCurrencySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetEmail) return;
    const finalAmount = action === "add" ? Math.abs(amount) : -Math.abs(amount);
    onUpdateUserCurrency(targetEmail, currency, finalAmount);
    alert(`Successfully ${action === "add" ? "granted" : "deducted"} ${Math.abs(amount)} ${currency} for ${targetEmail}!`);
  };

  return (
    <div className="space-y-8">
      {/* Secret Owner Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-red-950 border border-amber-500/40 p-6 sm:p-8 rounded-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500 text-slate-950 font-black">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black text-white">Owner Admin Dashboard</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  prohexa65@gmail.com
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Full platform control, user currency management, and 20% platform revenue vault
              </p>
            </div>
          </div>
        </div>

        {/* Platform 20% Cut Vault */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-amber-500/20">
          <div className="bg-slate-950/80 p-4 rounded-xl border border-amber-500/20 space-y-1">
            <span className="text-xs font-semibold text-slate-400">Platform 20% Coin Commission Vault</span>
            <div className="text-2xl font-black text-amber-400 flex items-center gap-1.5">
              <Coins className="w-5 h-5" />
              <span>{platformCutCoins.toLocaleString()}</span>
            </div>
          </div>

          <div className="bg-slate-950/80 p-4 rounded-xl border border-amber-500/20 space-y-1">
            <span className="text-xs font-semibold text-slate-400">Platform 20% Ruby Commission Vault</span>
            <div className="text-2xl font-black text-pink-400 flex items-center gap-1.5">
              <Gem className="w-5 h-5" />
              <span>{platformCutRubies.toLocaleString()}</span>
            </div>
          </div>

          <div className="bg-slate-950/80 p-4 rounded-xl border border-amber-500/20 space-y-1">
            <span className="text-xs font-semibold text-slate-400">Total Arcade Games</span>
            <div className="text-2xl font-black text-white">{allGames.length}</div>
          </div>
        </div>
      </div>

      {/* Currency Manager */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <h3 className="font-bold text-white text-lg">User Currency Manager</h3>

        <form onSubmit={handleCurrencySubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">User Email</label>
            <input
              type="email"
              required
              value={targetEmail}
              onChange={(e) => setTargetEmail(e.target.value)}
              placeholder="user@example.com"
              className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Currency</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as any)}
              className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400"
            >
              <option value="coins">🪙 Coins</option>
              <option value="rubies">💎 Rubies</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Amount</label>
            <input
              type="number"
              min={1}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Action</label>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value as any)}
              className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400"
            >
              <option value="add">Grant (+) Currency</option>
              <option value="remove">Deduct (-) Currency</option>
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-4 pt-2">
            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-md transition-all"
            >
              Apply Currency Transaction
            </button>
          </div>
        </form>
      </div>

      {/* Content Moderation */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-white text-lg">Platform Content Moderation</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase font-bold border-b border-slate-800">
              <tr>
                <th className="p-3">Title</th>
                <th className="p-3">Creator</th>
                <th className="p-3">Category</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {allGames.map((g) => (
                <tr key={g.id} className="hover:bg-slate-950/50">
                  <td className="p-3 font-bold text-white flex items-center gap-2">
                    <span>{g.thumbnailEmoji}</span>
                    <span>{g.title}</span>
                  </td>
                  <td className="p-3">{g.creatorName}</td>
                  <td className="p-3">{g.category}</td>
                  <td className="p-3">
                    {g.verified ? (
                      <span className="text-emerald-400 font-bold">Verified</span>
                    ) : (
                      <span className="text-amber-400 font-bold">Pending</span>
                    )}
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() => onModerateGame(g.id, "verify")}
                      className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-bold hover:bg-emerald-500/30"
                    >
                      Verify
                    </button>
                    <button
                      onClick={() => onModerateGame(g.id, "delete")}
                      className="px-2.5 py-1 rounded bg-red-500/20 text-red-300 font-bold hover:bg-red-500/30"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
