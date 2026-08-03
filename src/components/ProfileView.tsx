import React, { useState } from "react";
import { UserProfile, ShopItem } from "../types";
import { User, Shield, Coins, Gem, Award, Image, Sparkles } from "lucide-react";

interface ProfileViewProps {
  userProfile: UserProfile | null;
  shopItems: ShopItem[];
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onEquipItem: (type: "banner" | "glow" | "badge", id: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  userProfile,
  shopItems,
  onUpdateProfile,
  onEquipItem,
}) => {
  const [photoURLInput, setPhotoURLInput] = useState(userProfile?.photoURL || "");
  const [bannerURLInput, setBannerURLInput] = useState(userProfile?.bannerURL || "");

  if (!userProfile) return null;

  const equippedBannerItem = shopItems.find((i) => i.id === userProfile.equipped.banner);
  const equippedGlowItem = shopItems.find((i) => i.id === userProfile.equipped.glow);

  const bannerBg = userProfile.bannerURL
    ? `url("${userProfile.bannerURL}")`
    : equippedBannerItem?.gradient || "linear-gradient(135deg, #4c1d95, #1e1b4b)";

  const glowShadow =
    equippedGlowItem?.id === "glow_cyan"
      ? "0 0 25px #06b6d4"
      : equippedGlowItem?.id === "glow_gold"
      ? "0 0 25px #f59e0b"
      : equippedGlowItem?.id === "glow_rainbow"
      ? "0 0 25px #ec4899"
      : "0 0 15px rgba(255,255,255,0.3)";

  return (
    <div className="space-y-6">
      {/* Profile Cover Header */}
      <div
        className="relative rounded-2xl p-6 sm:p-8 min-h-[220px] flex flex-col justify-end border border-slate-800 bg-cover bg-center overflow-hidden shadow-2xl transition-all"
        style={{ backgroundImage: bannerBg }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-slate-900 border-4 border-slate-950 overflow-hidden flex items-center justify-center text-3xl font-bold shadow-2xl"
              style={{ boxShadow: glowShadow }}
            >
              {userProfile.photoURL ? (
                <img src={userProfile.photoURL} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                "👾"
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl sm:text-3xl font-black text-white">{userProfile.username}</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Lv. {userProfile.level} Player
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">{userProfile.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Summary Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
          <span className="text-xs text-slate-400 font-semibold">Games Played</span>
          <div className="text-xl font-bold text-white">{userProfile.gamesPlayed}</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
          <span className="text-xs text-slate-400 font-semibold">Bounty Points</span>
          <div className="text-xl font-bold text-amber-400">{userProfile.bountyPoints}</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
          <span className="text-xs text-slate-400 font-semibold">Coin Balance</span>
          <div className="text-xl font-bold text-amber-400 flex items-center gap-1">
            <Coins className="w-4 h-4" /> {userProfile.coins.toLocaleString()}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
          <span className="text-xs text-slate-400 font-semibold">Ruby Balance</span>
          <div className="text-xl font-bold text-pink-400 flex items-center gap-1">
            <Gem className="w-4 h-4" /> {userProfile.rubies.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Custom Avatar / Banner Image URLs */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-white text-base">Custom Profile Customization</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Avatar Image URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={photoURLInput}
                onChange={(e) => setPhotoURLInput(e.target.value)}
                placeholder="https://..."
                className="flex-1 p-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white"
              />
              <button
                onClick={() => onUpdateProfile({ photoURL: photoURLInput })}
                className="px-3 py-1.5 bg-amber-500 text-slate-950 font-bold text-xs rounded-lg"
              >
                Save
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Banner Cover Image URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={bannerURLInput}
                onChange={(e) => setBannerURLInput(e.target.value)}
                placeholder="https://..."
                className="flex-1 p-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white"
              />
              <button
                onClick={() => onUpdateProfile({ bannerURL: bannerURLInput })}
                className="px-3 py-1.5 bg-amber-500 text-slate-950 font-bold text-xs rounded-lg"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
