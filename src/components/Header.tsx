import React from "react";
import { UserProfile } from "../types";
import { Sparkles, Coins, Gem, Plus, LogIn, LogOut } from "lucide-react";

interface HeaderProps {
  userProfile: UserProfile | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openAuthModal: () => void;
  openAIGameStudio: () => void;
  openFiatModal: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  userProfile,
  activeTab,
  setActiveTab,
  openAuthModal,
  openAIGameStudio,
  openFiatModal,
  onLogout,
}) => {
  const isAdmin = userProfile?.email?.toLowerCase() === "prohexa65@gmail.com";

  return (
    <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 py-3">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
        {/* Top Bar - Bento Style */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 rounded-2xl px-4 sm:px-6 py-3 shadow-xl">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setActiveTab("home")}>
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-xl text-white shadow-lg shadow-indigo-600/30 group-hover:scale-105 transition-transform">
              🎮
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                BOUNTY <span className="text-indigo-400 font-extrabold">ARCADE</span>
              </h1>
              <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase block -mt-1">
                BENTO CREATOR STUDIO
              </span>
            </div>
          </div>

          {/* Gemini AI Command Trigger */}
          <button
            onClick={openAIGameStudio}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-xs shadow-lg shadow-indigo-500/20 transition-all transform hover:scale-105 active:scale-95 border border-indigo-400/30"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>✨ Gemini AI Creator</span>
          </button>

          {/* Wallet Currencies & Auth */}
          <div className="flex items-center gap-3">
            {/* Wallet Pills */}
            <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 rounded-full px-3 py-1.5">
              <div className="flex items-center gap-1.5 text-amber-400 font-extrabold text-xs sm:text-sm">
                <span>🪙</span>
                <span>{userProfile ? userProfile.coins.toLocaleString() : 0}</span>
              </div>
              <button
                onClick={openFiatModal}
                title="Top up Coins"
                className="w-4 h-4 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center transition-colors"
              >
                <Plus className="w-2.5 h-2.5 stroke-[3]" />
              </button>

              <div className="h-4 w-px bg-slate-700 mx-1" />

              <div className="flex items-center gap-1.5 text-cyan-400 font-extrabold text-xs sm:text-sm">
                <span>💎</span>
                <span>{userProfile ? userProfile.rubies.toLocaleString() : 0}</span>
              </div>
              <button
                onClick={openFiatModal}
                title="Top up Rubies"
                className="w-4 h-4 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 flex items-center justify-center transition-colors"
              >
                <Plus className="w-2.5 h-2.5 stroke-[3]" />
              </button>
            </div>

            <div className="hidden sm:block h-8 w-px bg-slate-800" />

            {/* Profile Pill */}
            {userProfile ? (
              <div className="flex items-center gap-2">
                <div
                  onClick={() => setActiveTab("profile")}
                  className="flex items-center gap-2 cursor-pointer p-1 pr-3 rounded-full bg-slate-800/90 border border-slate-700 hover:border-indigo-500/50 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full border-2 border-indigo-500 p-0.5 flex items-center justify-center overflow-hidden bg-slate-900">
                    {userProfile.photoURL ? (
                      <img src={userProfile.photoURL} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <span className="text-xs">👾</span>
                    )}
                  </div>
                  <div className="hidden sm:block text-left text-xs">
                    <div className="font-semibold text-slate-200 max-w-[90px] truncate">{userProfile.username}</div>
                    <div className="text-[10px] text-indigo-400 font-mono">Lv. {userProfile.level}</div>
                  </div>
                </div>
                <button
                  onClick={onLogout}
                  title="Sign Out"
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={openAuthModal}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors shadow-md"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs - Bento Bar */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-1.5 backdrop-blur-md">
          <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto no-scrollbar">
            {[
              { id: "home", label: "🍱 Bento Home" },
              { id: "games", label: "🎮 Arcade Games" },
              { id: "bounties", label: "🎯 Bounties & Challenges" },
              { id: "shop", label: "🛒 Marketplace" },
              { id: "creator", label: "🛠 Creator Studio" },
              { id: "profile", label: "👤 Profile" },
              ...(isAdmin ? [{ id: "admin", label: "🛡 Admin Panel" }] : []),
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30 border border-indigo-400/30"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
};

