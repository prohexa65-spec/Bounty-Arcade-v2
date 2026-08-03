import React from "react";
import { Bounty, PlatformMilestone, UserProfile } from "../types";
import { Trophy, Target, Coins, Gem, CheckCircle, Play } from "lucide-react";

interface BountySectionProps {
  bounties: Bounty[];
  milestones: PlatformMilestone[];
  userProfile: UserProfile | null;
  onClaimBounty: (bountyId: string) => void;
  onClaimMilestone: (milestoneId: string) => void;
  onPlayGameById: (gameId: string) => void;
}

export const BountySection: React.FC<BountySectionProps> = ({
  bounties,
  milestones,
  userProfile,
  onClaimBounty,
  onClaimMilestone,
  onPlayGameById,
}) => {
  return (
    <div className="space-y-8">
      {/* Bounties Header Banner - Bento Style */}
      <div className="bg-slate-900 border border-indigo-500/30 p-6 sm:p-8 rounded-3xl shadow-xl space-y-3 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-indigo-400" />
          <span className="text-xs font-mono uppercase tracking-wider text-indigo-400">
            Platform Challenges & Bounties
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-white">
          Active HTML Game Bounties
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
          Complete high-score bounties and challenges in arcade games to earn 🪙 Coins and 💎 Rubies.
        </p>
      </div>

      {/* Active Bounties Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {bounties.map((b) => (
          <div
            key={b.id}
            className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-3xl p-6 space-y-4 shadow-xl transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {b.difficulty} Challenge
                </span>
                <div className="flex items-center gap-2 font-black text-xs sm:text-sm">
                  <span className="text-amber-400 flex items-center gap-1 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800">
                    <Coins className="w-3.5 h-3.5" /> {b.rewardCoins}
                  </span>
                  {b.rewardRubies && (
                    <span className="text-cyan-400 flex items-center gap-1 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800">
                      <Gem className="w-3.5 h-3.5" /> {b.rewardRubies}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-bold text-white text-lg">{b.title}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{b.rules}</p>
                <div className="text-[11px] text-slate-500 mt-2 font-mono">
                  Game: <strong className="text-slate-300">{b.gameTitle}</strong>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => onPlayGameById(b.gameId)}
                className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Play Game</span>
              </button>
              <button
                onClick={() => onClaimBounty(b.id)}
                className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-md shadow-indigo-600/20 transition-all"
              >
                Claim Bounty
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Platform Milestones */}
      <div className="space-y-4 pt-6 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-indigo-400" />
            <h3 className="text-xl font-bold text-white">Platform Milestones</h3>
          </div>
          <span className="text-xs font-mono text-slate-400">Earn coins & rubies as you level up</span>
        </div>

        <div className="space-y-3">
          {milestones.map((m) => {
            const completed = userProfile?.milestonesCompleted?.includes(m.id);
            let currentVal = 0;
            if (m.currentProgressKey !== "custom" && userProfile) {
              currentVal = (userProfile[m.currentProgressKey] as number) || 0;
            }
            const progress = Math.min(100, Math.floor((currentVal / m.targetCount) * 100));

            return (
              <div
                key={m.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-md hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <div className="text-3xl p-3 rounded-2xl bg-slate-950 border border-slate-800 shrink-0">
                    {m.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">{m.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{m.description}</p>
                    <div className="mt-2 w-48 h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                      <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 font-bold text-xs font-mono">
                    <span className="text-amber-400 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" /> +{m.rewardCoins}
                    </span>
                    <span className="text-cyan-400 flex items-center gap-1">
                      <Gem className="w-3.5 h-3.5" /> +{m.rewardRubies}
                    </span>
                  </div>

                  {completed ? (
                    <span className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 font-bold text-xs flex items-center gap-1 border border-emerald-500/30">
                      <CheckCircle className="w-3.5 h-3.5" /> Claimed
                    </span>
                  ) : (
                    <button
                      onClick={() => onClaimMilestone(m.id)}
                      disabled={progress < 100}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md"
                    >
                      {progress >= 100 ? "Claim Reward!" : `${progress}%`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

