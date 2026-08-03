import React, { useEffect, useRef } from "react";
import { Game, UserProfile } from "../types";
import { X, Maximize2, ShieldCheck, User, Coins, Heart, Trophy, Share2 } from "lucide-react";
import { incrementGamePlays } from "../lib/firebase";

interface GamePlayerModalProps {
  game: Game | null;
  userProfile: UserProfile | null;
  onClose: () => void;
  onEarnCoins: (amount: number) => void;
  onSpendCoins: (amount: number, creatorId: string, creatorName: string) => void;
}

export const GamePlayerModal: React.FC<GamePlayerModalProps> = ({
  game,
  userProfile,
  onClose,
  onEarnCoins,
  onSpendCoins,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!game) return;

    // Increment Firestore plays counter
    incrementGamePlays(game.id).catch(() => {});

    const handleMessage = (e: MessageEvent) => {
      const data = e.data;
      if (!data || typeof data !== "object") return;

      if (data.type === "EARN_COINS") {
        const amount = Math.min(200, Math.max(1, Number(data.amount) || 5));
        onEarnCoins(amount);
      } else if (data.type === "SPEND_COINS") {
        const amount = Math.max(1, Number(data.amount) || 10);
        onSpendCoins(amount, game.creatorId, game.creatorName);
      } else if (data.type === "GET_USER_BALANCE") {
        if (iframeRef.current?.contentWindow) {
          iframeRef.current.contentWindow.postMessage(
            {
              type: "USER_BALANCE",
              coins: userProfile?.coins || 0,
              rubies: userProfile?.rubies || 0,
            },
            "*"
          );
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [game, userProfile, onEarnCoins, onSpendCoins]);

  if (!game) return null;

  const handleFullscreen = () => {
    if (iframeRef.current) {
      if (iframeRef.current.requestFullscreen) {
        iframeRef.current.requestFullscreen();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/90 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Topbar */}
        <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-2xl">{game.thumbnailEmoji || "🎮"}</div>
            <div>
              <h2 className="font-bold text-white text-base flex items-center gap-2">
                {game.title}
                {game.verified && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> AI Certified
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400">Created by <span className="text-amber-400 font-semibold">{game.creatorName}</span></p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleFullscreen}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1.5 text-xs font-semibold"
              title="Fullscreen"
            >
              <Maximize2 className="w-4 h-4" />
              <span className="hidden sm:inline">Fullscreen</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Game Sandbox IFrame */}
        <div className="relative flex-1 bg-black overflow-hidden flex items-center justify-center">
          <iframe
            ref={iframeRef}
            title={game.title}
            srcDoc={game.html}
            className="w-full h-full border-0"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          />
        </div>

        {/* Footer info & revenue info */}
        <div className="px-5 py-3 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-3">
          <div className="flex items-center gap-4">
            <span>🎮 Category: <strong className="text-white">{game.category}</strong></span>
            <span>⚡ Difficulty: <strong className="text-amber-400">{game.difficulty}</strong></span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-slate-500 text-[11px]">
              💡 80% of in-game purchases support creator <strong className="text-slate-300">{game.creatorName}</strong>
            </span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                alert("Game link copied to clipboard!");
              }}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center gap-1"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
