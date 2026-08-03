import React, { useState } from "react";
import { ShopItem, UserProfile } from "../types";
import { Sparkles, Coins, Gem, Check, ShoppingBag, Wand2, RefreshCw } from "lucide-react";

interface ShopSectionProps {
  items: ShopItem[];
  userProfile: UserProfile | null;
  onBuyItem: (item: ShopItem) => void;
  onEquipItem: (type: "banner" | "glow" | "badge", id: string) => void;
  onAddGeneratedItems: (newItems: ShopItem[]) => void;
}

export const ShopSection: React.FC<ShopSectionProps> = ({
  items,
  userProfile,
  onBuyItem,
  onEquipItem,
  onAddGeneratedItems,
}) => {
  const [activeCategory, setActiveCategory] = useState<"banners" | "glows" | "badges" | "powerups">("banners");
  const [generating, setGenerating] = useState(false);
  const [themeInput, setThemeInput] = useState("Cyberpunk Cybernetics");

  const handleGenerateShopItems = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/gemini/generate-shop-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: themeInput }),
      });

      if (!res.ok) throw new Error("Failed to generate shop items");
      const data = await res.json();

      if (data.items && Array.isArray(data.items)) {
        onAddGeneratedItems(data.items);
        alert(`Gemini AI generated ${data.items.length} new items for the Shop!`);
      }
    } catch (error: any) {
      alert("Error generating shop items: " + error.message);
    } finally {
      setGenerating(false);
    }
  };

  const filteredItems = items.filter((item) => item.type === activeCategory);

  return (
    <div className="space-y-6">
      {/* Shop Header Banner - Bento Style */}
      <div className="bg-slate-900 border border-indigo-500/30 p-6 sm:p-8 rounded-3xl shadow-xl space-y-3 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-indigo-400" />
          <span className="text-xs font-mono uppercase tracking-wider text-indigo-400">
            Official Arcade Marketplace • 80% Creator Royalty
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-white">
          Personalize Your Arcade Legacy
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
          Buy custom themes, profile banners, avatar glowing halos, and game powerups.
          <strong className="text-indigo-400 font-bold block mt-1">
            80% of creator sales go directly to creators, and 20% supports the platform!
          </strong>
        </p>
      </div>

      {/* AI Dynamic Shop Generator - Bento Card */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Gemini AI Shop Generator</h3>
            <p className="text-xs text-slate-400">Dynamically synthesize new themed assets & powerups for the store</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <input
            type="text"
            value={themeInput}
            onChange={(e) => setThemeInput(e.target.value)}
            placeholder="e.g. Neon Samurai, Retro Sci-Fi..."
            className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 flex-1 sm:w-48"
          />
          <button
            onClick={handleGenerateShopItems}
            disabled={generating}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-indigo-600/20 disabled:opacity-50 transition-all flex items-center gap-1.5 whitespace-nowrap"
          >
            {generating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
            <span>Generate Items</span>
          </button>
        </div>
      </div>

      {/* Categories Bar */}
      <div className="flex gap-2 border-b border-slate-800 pb-3 overflow-x-auto">
        {[
          { id: "banners", label: "🖼️ Profile Banners" },
          { id: "glows", label: "✨ Avatar Glows" },
          { id: "badges", label: "🏅 Creator Badges" },
          { id: "powerups", label: "⚡ Game Power-Ups" },
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeCategory === cat.id
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30 border border-indigo-400/30"
                : "bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Shop Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => {
          const owned =
            userProfile?.inventory[item.type]?.includes(item.id) ||
            item.cost === 0;

          const isEquipped =
            (item.type === "banners" && userProfile?.equipped.banner === item.id) ||
            (item.type === "glows" && userProfile?.equipped.glow === item.id) ||
            (item.type === "badges" && userProfile?.equipped.badge === item.id);

          return (
            <div
              key={item.id}
              className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-3xl p-5 flex flex-col justify-between space-y-4 shadow-xl transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-3xl p-3 rounded-2xl bg-slate-950 border border-slate-800 inline-block">
                    {item.emoji}
                  </div>
                  <div className="flex items-center gap-1 font-extrabold text-xs sm:text-sm bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800">
                    {item.currency === "coins" ? (
                      <span className="text-amber-400 flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5" /> {item.cost.toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-cyan-400 flex items-center gap-1">
                        <Gem className="w-3.5 h-3.5" /> {item.cost.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-white text-base">{item.name}</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.description}</p>
                </div>

                {item.creatorName && (
                  <div className="text-[11px] text-indigo-300 font-mono">
                    Creator Item by {item.creatorName} (80% Royalty)
                  </div>
                )}
              </div>

              {/* Action Button */}
              {owned ? (
                item.type !== "powerups" ? (
                  isEquipped ? (
                    <button
                      disabled
                      className="w-full py-2.5 px-3 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5 cursor-default"
                    >
                      <Check className="w-4 h-4" />
                      <span>Equipped</span>
                    </button>
                  ) : (
                    <button
                      onClick={() =>
                        onEquipItem(
                          item.type === "banners" ? "banner" : item.type === "glows" ? "glow" : "badge",
                          item.id
                        )
                      }
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
                    >
                      Equip Item
                    </button>
                  )
                ) : (
                  <span className="block text-center text-xs font-bold text-emerald-400">
                    Active Power-up
                  </span>
                )
              ) : (
                <button
                  onClick={() => onBuyItem(item)}
                  className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-slate-200 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-1.5 transition-all transform hover:scale-[1.02]"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Buy Now</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
