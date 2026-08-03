import React, { useState } from "react";
import { Game, Bounty, UserProfile } from "../types";
import { Wrench, Sparkles, Plus, DollarSign, Coins, Gem, Code, Rocket, ShieldCheck } from "lucide-react";

interface CreatorStudioProps {
  userProfile: UserProfile | null;
  creatorGames: Game[];
  creatorBounties: Bounty[];
  onOpenAIGameStudio: () => void;
  onPublishManualGame: (game: Omit<Game, "id" | "plays" | "likes" | "createdAt">) => void;
  onCreateBounty: (bounty: Omit<Bounty, "id">) => void;
}

export const CreatorStudio: React.FC<CreatorStudioProps> = ({
  userProfile,
  creatorGames,
  creatorBounties,
  onOpenAIGameStudio,
  onPublishManualGame,
  onCreateBounty,
}) => {
  const [activeTab, setActiveTab] = useState<"games" | "create" | "bounty">("create");

  // Manual form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Arcade");
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard" | "Extreme">("Medium");
  const [thumbnailEmoji, setThumbnailEmoji] = useState("👾");
  const [html, setHtml] = useState("");

  // Bounty form state
  const [bountyGameId, setBountyGameId] = useState("");
  const [bountyTitle, setBountyTitle] = useState("");
  const [bountyRules, setBountyRules] = useState("");
  const [bountyDifficulty, setBountyDifficulty] = useState<"Easy" | "Medium" | "Hard" | "Extreme">("Medium");
  const [bountyReward, setBountyReward] = useState(500);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !html) return;

    onPublishManualGame({
      title,
      description,
      category,
      difficulty,
      thumbnailEmoji,
      html,
      creatorId: userProfile?.uid || "user_creator",
      creatorName: userProfile?.username || "Creator",
      verified: true,
      verificationBadge: "🛡️ Creator Verified",
      contentRating: "Everyone (E)",
    });

    setTitle("");
    setDescription("");
    setHtml("");
    alert("Game published to Bounty Arcade!");
  };

  const handleBountySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const game = creatorGames.find((g) => g.id === bountyGameId);
    if (!game || !bountyTitle) return;

    onCreateBounty({
      gameId: game.id,
      gameTitle: game.title,
      title: bountyTitle,
      rules: bountyRules,
      difficulty: bountyDifficulty,
      rewardCoins: bountyReward,
      rewardRubies: Math.floor(bountyReward / 100),
      active: true,
      creatorId: userProfile?.uid || "user_creator",
    });

    setBountyTitle("");
    setBountyRules("");
    alert("Bounty published!");
  };

  return (
    <div className="space-y-8">
      {/* Creator Header & Royalty Earnings Dashboard */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-tr from-amber-500 to-red-500 text-slate-950 font-black">
              <Wrench className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white">Creator Studio</h2>
              <p className="text-xs text-slate-400">
                Build HTML games using Gemini AI, host bounties, and earn royalties
              </p>
            </div>
          </div>

          <button
            onClick={onOpenAIGameStudio}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black text-xs shadow-lg shadow-purple-500/25 transition-all flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate Game with Gemini AI</span>
          </button>
        </div>

        {/* Royalty Earnings Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800">
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <span className="text-xs font-semibold text-slate-400">Creator Coins Earned (80% Cut)</span>
            <div className="text-2xl font-black text-amber-400 flex items-center gap-1.5">
              <Coins className="w-5 h-5" />
              <span>{userProfile?.creatorEarnings.coins.toLocaleString() || 0}</span>
            </div>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <span className="text-xs font-semibold text-slate-400">Creator Rubies Earned (80% Cut)</span>
            <div className="text-2xl font-black text-pink-400 flex items-center gap-1.5">
              <Gem className="w-5 h-5" />
              <span>{userProfile?.creatorEarnings.rubies.toLocaleString() || 0}</span>
            </div>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <span className="text-xs font-semibold text-slate-400">Platform Revenue Split</span>
            <div className="text-xs font-bold text-emerald-400 mt-1">
              80% to Creator / 20% to Platform
            </div>
            <p className="text-[10px] text-slate-500">
              When users spend currency on your items, 80% transfers directly to your balance.
            </p>
          </div>
        </div>
      </div>

      {/* Mode Sub-Tabs */}
      <div className="flex gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab("create")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === "create" ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-slate-400 hover:text-white"
          }`}
        >
          ➕ Publish HTML Game
        </button>
        <button
          onClick={() => setActiveTab("bounty")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === "bounty" ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-slate-400 hover:text-white"
          }`}
        >
          🎯 Create Bounty Challenge
        </button>
        <button
          onClick={() => setActiveTab("games")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === "games" ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-slate-400 hover:text-white"
          }`}
        >
          🎮 My Published Games ({creatorGames.length})
        </button>
      </div>

      {/* Forms & Views */}
      {activeTab === "create" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-bold text-white text-lg">Single-File HTML Game Publisher</h3>
              <p className="text-xs text-slate-400">Paste standard single-file HTML/CSS/JS code or use Gemini AI</p>
            </div>
            <button
              type="button"
              onClick={onOpenAIGameStudio}
              className="px-3.5 py-2 rounded-lg bg-purple-600/20 text-purple-300 border border-purple-500/30 font-bold text-xs flex items-center gap-1.5 hover:bg-purple-600/30"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Use Gemini AI Auto-Generator</span>
            </button>
          </div>

          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Game Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Laser Star Blaster"
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Thumbnail Emoji</label>
                <input
                  type="text"
                  maxLength={2}
                  value={thumbnailEmoji}
                  onChange={(e) => setThumbnailEmoji(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400"
                >
                  <option value="Arcade">Arcade</option>
                  <option value="Action">Action</option>
                  <option value="Retro">Retro</option>
                  <option value="Puzzle">Puzzle</option>
                  <option value="Physics">Physics</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                  <option value="Extreme">Extreme</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short gameplay overview..."
                className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">HTML5 Game Source Code</label>
              <textarea
                required
                rows={8}
                value={html}
                onChange={(e) => setHtml(e.target.value)}
                placeholder="<!DOCTYPE html><html><head><style>...</style></head><body><script>...</script></body></html>"
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs font-mono focus:outline-none focus:border-amber-400"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Rocket className="w-4 h-4" />
              <span>Publish Game to Marketplace</span>
            </button>
          </form>
        </div>
      )}

      {activeTab === "bounty" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <h3 className="font-bold text-white text-lg">Create Game Bounty Challenge</h3>

          <form onSubmit={handleBountySubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Select Game</label>
              <select
                value={bountyGameId}
                onChange={(e) => setBountyGameId(e.target.value)}
                className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400"
              >
                <option value="">-- Choose one of your published games --</option>
                {creatorGames.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Bounty Title</label>
                <input
                  type="text"
                  required
                  value={bountyTitle}
                  onChange={(e) => setBountyTitle(e.target.value)}
                  placeholder="e.g. Score 200 Points Challenge"
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Reward Coins</label>
                <input
                  type="number"
                  min={100}
                  step={50}
                  value={bountyReward}
                  onChange={(e) => setBountyReward(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Challenge Rules</label>
              <textarea
                required
                rows={3}
                value={bountyRules}
                onChange={(e) => setBountyRules(e.target.value)}
                placeholder="Describe how to earn this bounty..."
                className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
              />
            </div>

            <button
              type="submit"
              disabled={!bountyGameId}
              className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-md transition-all disabled:opacity-40"
            >
              Publish Bounty Challenge
            </button>
          </form>
        </div>
      )}

      {activeTab === "games" && (
        <div className="space-y-4">
          <h3 className="font-bold text-white text-lg">Your Published Games</h3>

          {creatorGames.length === 0 ? (
            <p className="text-slate-400 text-sm italic">You haven't published any games yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {creatorGames.map((g) => (
                <div key={g.id} className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">{g.thumbnailEmoji}</div>
                    <div>
                      <h4 className="font-bold text-white text-sm">{g.title}</h4>
                      <p className="text-xs text-slate-400">{g.category} • {g.difficulty}</p>
                    </div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                    Active
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
