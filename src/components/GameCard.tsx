import React from "react";
import { Game } from "../types";
import { Play, ShieldCheck, Heart, User } from "lucide-react";

interface GameCardProps {
  game: Game;
  onPlay: (game: Game) => void;
  onLike?: (gameId: string) => void;
}

export const GameCard: React.FC<GameCardProps> = ({ game, onPlay, onLike }) => {
  return (
    <div className="group relative bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-3xl overflow-hidden shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col justify-between">
      {/* Cover / Thumbnail Header */}
      <div>
        <div className="relative h-44 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center overflow-hidden">
          {game.thumbnailURL ? (
            <img
              src={game.thumbnailURL}
              alt={game.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="text-6xl group-hover:scale-125 transition-transform duration-300">
              {game.thumbnailEmoji || "🎮"}
            </div>
          )}

          {/* Badges Overlay */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-slate-950/80 text-indigo-300 border border-indigo-500/30 backdrop-blur-md">
              {game.category}
            </span>
            {game.verified && (
              <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-400/30 backdrop-blur-md flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> AI Verified
              </span>
            )}
          </div>

          <div className="absolute top-3 right-3">
            <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-slate-950/80 text-slate-300 border border-slate-700 backdrop-blur-md">
              {game.difficulty}
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-2">
          <h3 className="font-bold text-white text-base group-hover:text-indigo-400 transition-colors line-clamp-1">
            {game.title}
          </h3>
          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {game.description}
          </p>
        </div>
      </div>

      {/* Footer Info & Play Button */}
      <div className="p-5 pt-0 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-3">
          <div className="flex items-center gap-1.5 font-medium truncate max-w-[130px]">
            <User className="w-3.5 h-3.5 text-slate-500" />
            <span className="truncate">{game.creatorName || "Creator"}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 font-mono">{game.plays || 0} plays</span>
            {onLike && (
              <button
                onClick={() => onLike(game.id)}
                className="hover:text-pink-400 flex items-center gap-0.5 transition-colors"
              >
                <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500/20" />
                <span className="text-[11px]">{game.likes || 0}</span>
              </button>
            )}
          </div>
        </div>

        <button
          onClick={() => onPlay(game)}
          className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-200 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02]"
        >
          <Play className="w-4 h-4 fill-slate-950" />
          <span>PLAY TEST GAME</span>
        </button>
      </div>
    </div>
  );
};

