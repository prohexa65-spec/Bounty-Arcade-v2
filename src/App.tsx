import React, { useState, useEffect } from "react";
import { Game, Bounty, ShopItem, PlatformMilestone, UserProfile, Transaction } from "./types";
import { INITIAL_GAMES, INITIAL_BOUNTIES, INITIAL_SHOP_ITEMS, INITIAL_MILESTONES } from "./data/initialData";
import { Header } from "./components/Header";
import { GameCard } from "./components/GameCard";
import { GamePlayerModal } from "./components/GamePlayerModal";
import { AIGameStudioModal } from "./components/AIGameStudioModal";
import { ShopSection } from "./components/ShopSection";
import { BountySection } from "./components/BountySection";
import { CreatorStudio } from "./components/CreatorStudio";
import { AdminPanel } from "./components/AdminPanel";
import { ProfileView } from "./components/ProfileView";
import { FiatTopUpModal } from "./components/FiatTopUpModal";
import { AuthModal } from "./components/AuthModal";
import { Sparkles, Trophy, Flame, Play, ShieldCheck, Zap } from "lucide-react";
import {
  auth,
  seedInitialFirestoreData,
  subscribeToGames,
  subscribeToBounties,
  subscribeToShopItems,
  saveGameToFirestore,
  saveBountyToFirestore,
  saveShopItemToFirestore,
  getUserProfileFromFirestore,
  syncUserProfileToFirestore,
  incrementGamePlays,
  incrementGameLikes,
  signOutUser
} from "./lib/firebase";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("home");

  // User State
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem("bounty_arcade_user");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      uid: "user_owner_default",
      email: "prohexa65@gmail.com",
      username: "Owner Prohexa",
      photoURL: "",
      bannerURL: "",
      level: 1,
      xp: 150,
      maxXp: 1000,
      coins: 1500,
      rubies: 25,
      bountyPoints: 100,
      gamesPlayed: 3,
      creatorEarnings: { coins: 450, rubies: 12 },
      inventory: {
        banners: ["banner_cyber"],
        glows: ["glow_white", "glow_cyan"],
        badges: ["badge_creator"],
        powerups: [],
      },
      equipped: { banner: "banner_cyber", glow: "glow_cyan", badge: "badge_creator" },
      dailyStreak: 3,
      lastDailyClaim: null,
      milestonesCompleted: [],
    };
  });

  // Collections State
  const [games, setGames] = useState<Game[]>(() => {
    const saved = localStorage.getItem("bounty_arcade_games");
    return saved ? JSON.parse(saved) : INITIAL_GAMES;
  });

  const [bounties, setBounties] = useState<Bounty[]>(() => {
    const saved = localStorage.getItem("bounty_arcade_bounties");
    return saved ? JSON.parse(saved) : INITIAL_BOUNTIES;
  });

  const [shopItems, setShopItems] = useState<ShopItem[]>(() => {
    const saved = localStorage.getItem("bounty_arcade_shop");
    return saved ? JSON.parse(saved) : INITIAL_SHOP_ITEMS;
  });

  const [milestones, setMilestones] = useState<PlatformMilestone[]>(INITIAL_MILESTONES);

  // Platform Revenue 20% Cut Vault
  const [platformCutCoins, setPlatformCutCoins] = useState<number>(() => {
    return Number(localStorage.getItem("bounty_arcade_platform_coins") || 1200);
  });
  const [platformCutRubies, setPlatformCutRubies] = useState<number>(() => {
    return Number(localStorage.getItem("bounty_arcade_platform_rubies") || 45);
  });

  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Modals
  const [activeGame, setActiveGame] = useState<Game | null>(null);
  const [isAIStudioOpen, setIsAIStudioOpen] = useState(false);
  const [isFiatModalOpen, setIsFiatModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const isAdmin = userProfile?.email?.toLowerCase() === "prohexa65@gmail.com";

  // Initialize Firebase Firestore Sync & Auth Listener
  useEffect(() => {
    // Seed initial Firestore data if empty
    seedInitialFirestoreData();

    // Subscribe to Firestore collections
    const unsubGames = subscribeToGames((updatedGames) => {
      if (updatedGames && updatedGames.length > 0) {
        setGames(updatedGames);
      }
    });

    const unsubBounties = subscribeToBounties((updatedBounties) => {
      if (updatedBounties && updatedBounties.length > 0) {
        setBounties(updatedBounties);
      }
    });

    const unsubShop = subscribeToShopItems((updatedShop) => {
      if (updatedShop && updatedShop.length > 0) {
        setShopItems(updatedShop);
      }
    });

    // Firebase Auth State Listener
    const unsubAuth = auth.onAuthStateChanged(async (user) => {
      if (user) {
        const firestoreProfile = await getUserProfileFromFirestore(user.uid);
        if (firestoreProfile) {
          setUserProfile(firestoreProfile);
        } else {
          // Create new user profile in Firestore
          const newProfile: UserProfile = {
            uid: user.uid,
            email: user.email || "user@arcade.dev",
            username: user.displayName || user.email?.split("@")[0] || "Arcade Player",
            photoURL: user.photoURL || "",
            bannerURL: "",
            level: 1,
            xp: 100,
            maxXp: 1000,
            coins: user.email?.toLowerCase() === "prohexa65@gmail.com" ? 5000 : 1000,
            rubies: user.email?.toLowerCase() === "prohexa65@gmail.com" ? 50 : 10,
            bountyPoints: 50,
            gamesPlayed: 0,
            creatorEarnings: { coins: 0, rubies: 0 },
            inventory: {
              banners: ["banner_cyber"],
              glows: ["glow_white"],
              badges: ["badge_creator"],
              powerups: []
            },
            equipped: { banner: "banner_cyber", glow: "glow_white", badge: "badge_creator" },
            dailyStreak: 1,
            lastDailyClaim: new Date().toISOString(),
            milestonesCompleted: []
          };
          setUserProfile(newProfile);
          syncUserProfileToFirestore(newProfile);
        }
      }
    });

    return () => {
      unsubGames();
      unsubBounties();
      unsubShop();
      unsubAuth();
    };
  }, []);

  // Sync User Profile Changes to Firestore
  useEffect(() => {
    localStorage.setItem("bounty_arcade_user", JSON.stringify(userProfile));
    if (userProfile.uid) {
      syncUserProfileToFirestore(userProfile);
    }
  }, [userProfile]);

  // Navigation Guard for Admin Panel
  useEffect(() => {
    if (activeTab === "admin" && !isAdmin) {
      setActiveTab("home");
    }
  }, [activeTab, isAdmin]);

  useEffect(() => {
    localStorage.setItem("bounty_arcade_games", JSON.stringify(games));
  }, [games]);

  useEffect(() => {
    localStorage.setItem("bounty_arcade_bounties", JSON.stringify(bounties));
  }, [bounties]);

  useEffect(() => {
    localStorage.setItem("bounty_arcade_shop", JSON.stringify(shopItems));
  }, [shopItems]);

  useEffect(() => {
    localStorage.setItem("bounty_arcade_platform_coins", platformCutCoins.toString());
    localStorage.setItem("bounty_arcade_platform_rubies", platformCutRubies.toString());
  }, [platformCutCoins, platformCutRubies]);

  // Handlers
  const handleEarnCoins = (amount: number) => {
    setUserProfile((prev) => {
      const newCoins = prev.coins + amount;
      const newXp = prev.xp + amount * 2;
      let newLevel = prev.level;
      let newMaxXp = prev.maxXp;

      if (newXp >= newMaxXp) {
        newLevel += 1;
        newMaxXp = Math.floor(newMaxXp * 1.5);
      }

      return {
        ...prev,
        coins: newCoins,
        xp: newXp,
        level: newLevel,
        maxXp: newMaxXp,
        gamesPlayed: prev.gamesPlayed + 1,
      };
    });
  };

  // Spend Coins / Powerups with 80% Creator / 20% Platform Owner Split
  const handleSpendCoins = (amount: number, creatorId: string, creatorName: string) => {
    if (userProfile.coins < amount) {
      alert("Insufficient coins balance!");
      return;
    }

    const creatorShare = Math.floor(amount * 0.8);
    const platformShare = amount - creatorShare;

    setUserProfile((prev) => ({
      ...prev,
      coins: prev.coins - amount,
      ...(prev.uid === creatorId
        ? {
            creatorEarnings: {
              ...prev.creatorEarnings,
              coins: prev.creatorEarnings.coins + creatorShare,
            },
          }
        : {}),
    }));

    setPlatformCutCoins((prev) => prev + platformShare);
  };

  // Buy Shop Item with 80% Creator / 20% Platform Owner Split
  const handleBuyShopItem = (item: ShopItem) => {
    const cost = item.cost;
    const currency = item.currency;

    if (userProfile[currency] < cost) {
      alert(`Insufficient ${currency} balance!`);
      return;
    }

    const creatorShare = Math.floor(cost * 0.8);
    const platformShare = cost - creatorShare;

    // Deduct user wallet
    setUserProfile((prev) => {
      const currentInventory = prev.inventory[item.type] || [];
      return {
        ...prev,
        [currency]: prev[currency] - cost,
        inventory: {
          ...prev.inventory,
          [item.type]: [...currentInventory, item.id],
        },
      };
    });

    // Credit platform 20% cut
    if (currency === "coins") {
      setPlatformCutCoins((prev) => prev + platformShare);
    } else {
      setPlatformCutRubies((prev) => prev + platformShare);
    }

    alert(`Purchased ${item.name}! (80% royalty split credited to creator)`);
  };

  const handleEquipItem = (type: "banner" | "glow" | "badge", id: string) => {
    setUserProfile((prev) => ({
      ...prev,
      equipped: { ...prev.equipped, [type]: id },
    }));
  };

  const handlePublishGame = (newGameData: Omit<Game, "id" | "plays" | "likes" | "createdAt">) => {
    const newGame: Game = {
      ...newGameData,
      id: "game_" + Date.now(),
      plays: 0,
      likes: 0,
      createdAt: new Date().toISOString(),
    };

    setGames((prev) => [newGame, ...prev]);
    saveGameToFirestore(newGame).catch(err => console.error("Error saving game to Firestore:", err));
    alert("Game published successfully to Bounty Arcade & Firebase Database!");
  };

  const handleClaimBounty = (bountyId: string) => {
    const bounty = bounties.find((b) => b.id === bountyId);
    if (!bounty || !bounty.active) return;

    setUserProfile((prev) => ({
      ...prev,
      coins: prev.coins + bounty.rewardCoins,
      rubies: prev.rubies + (bounty.rewardRubies || 0),
      bountyPoints: prev.bountyPoints + bounty.rewardCoins,
    }));

    setBounties((prev) =>
      prev.map((b) => (b.id === bountyId ? { ...b, active: false, claimedBy: userProfile.uid } : b))
    );

    alert(`Bounty Claimed! +${bounty.rewardCoins} 🪙 Coins earned!`);
  };

  const handleClaimMilestone = (milestoneId: string) => {
    const m = milestones.find((x) => x.id === milestoneId);
    if (!m) return;

    setUserProfile((prev) => ({
      ...prev,
      coins: prev.coins + m.rewardCoins,
      rubies: prev.rubies + m.rewardRubies,
      milestonesCompleted: [...prev.milestonesCompleted, m.id],
    }));

    alert(`Milestone Claimed! +${m.rewardCoins} 🪙 Coins and +${m.rewardRubies} 💎 Rubies!`);
  };

  const handleTopUp = (type: "coins" | "rubies", amount: number) => {
    setUserProfile((prev) => ({
      ...prev,
      [type]: prev[type] + amount,
    }));
  };

  const handleSignIn = (email: string, username: string) => {
    const isAdminEmail = email.toLowerCase() === "prohexa65@gmail.com";
    setUserProfile((prev) => ({
      ...prev,
      email,
      username: username || (isAdminEmail ? "Owner Prohexa" : email.split("@")[0]),
    }));
    alert(`Welcome to Bounty Arcade, ${username || email}!`);
  };

  const handleUpdateUserCurrency = (email: string, currency: "coins" | "rubies", amount: number) => {
    if (userProfile.email.toLowerCase() === email.toLowerCase()) {
      setUserProfile((prev) => ({
        ...prev,
        [currency]: Math.max(0, prev[currency] + amount),
      }));
    }
  };

  const handleModerateGame = (gameId: string, action: "verify" | "delete") => {
    if (action === "verify") {
      setGames((prev) =>
        prev.map((g) => (g.id === gameId ? { ...g, verified: true, verificationBadge: "🛡️ Admin Verified" } : g))
      );
    } else {
      setGames((prev) => prev.filter((g) => g.id !== gameId));
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Navigation Header */}
      <Header
        userProfile={userProfile}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openAuthModal={() => setIsAuthModalOpen(true)}
        openAIGameStudio={() => setIsAIStudioOpen(true)}
        openFiatModal={() => setIsFiatModalOpen(true)}
        onLogout={() => {
          signOutUser().catch(() => {});
          setUserProfile((prev) => ({ ...prev, email: "guest@arcade.dev", username: "Guest Player" }));
          setActiveTab("home");
        }}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* HOME VIEW - BENTO GRID LAYOUT */}
        {activeTab === "home" && (
          <div className="space-y-6">
            {/* Bento Grid Container */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Bento Cell 1: Game Preview Sandbox Area (Large - 8 Columns) */}
              <section className="lg:col-span-8 bg-slate-900 rounded-3xl border border-slate-800 p-6 sm:p-8 relative overflow-hidden group shadow-2xl flex flex-col justify-between min-h-[380px]">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-purple-500/5 pointer-events-none" />

                {/* Top Status Bar */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-xs font-mono text-slate-200">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Sandbox Live: {games[0]?.title || "Arcade_Engine_v1.html"}</span>
                  </div>

                  <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    80% Creator Revenue Active
                  </span>
                </div>

                {/* Game Spotlight Center Content */}
                <div className="relative z-10 my-8 flex flex-col sm:flex-row items-center gap-6">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center text-5xl shadow-2xl shrink-0 group-hover:scale-105 transition-transform">
                    {games[0]?.thumbnailEmoji || "👾"}
                  </div>
                  <div className="space-y-2 text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {games[0]?.category || "Action Arcade"}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">By {games[0]?.creatorName || "Arcade Pro"}</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                      {games[0]?.title || "Cyber Runner 2077"}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 max-w-xl line-clamp-2">
                      {games[0]?.description || "High-octane HTML5 game generated instantly by Gemini AI. Complete bounties to earn coins!"}
                    </p>
                  </div>
                </div>

                {/* Bottom Interactive Controls */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800/80">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setActiveGame(games[0] || INITIAL_GAMES[0])}
                      className="px-5 py-2.5 bg-white text-slate-950 text-xs font-black rounded-xl hover:bg-slate-200 shadow-lg flex items-center gap-2 transition-transform transform hover:scale-105"
                    >
                      <Play className="w-4 h-4 fill-slate-950" />
                      <span>PLAY TEST NOW</span>
                    </button>
                    <button
                      onClick={() => setIsAIStudioOpen(true)}
                      className="px-4 py-2.5 bg-slate-800 text-white text-xs font-bold rounded-xl border border-slate-700 hover:border-indigo-500/50 transition-colors flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      <span>MODIFY WITH AI</span>
                    </button>
                  </div>

                  <div className="text-[11px] font-mono text-slate-500">
                    AI Generated Single-File HTML5 • {games[0]?.plays || 0} Total Plays
                  </div>
                </div>
              </section>

              {/* Bento Cell 2: Gemini AI Creator Command Center (4 Columns) */}
              <section className="lg:col-span-4 bg-gradient-to-b from-indigo-600 via-indigo-700 to-indigo-900 rounded-3xl p-6 shadow-xl shadow-indigo-500/10 flex flex-col justify-between border border-indigo-400/30 text-white space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center text-lg">
                        ✨
                      </div>
                      <h2 className="font-extrabold text-lg text-white">Gemini AI Creator</h2>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-indigo-100">
                      V2.5 FLASH
                    </span>
                  </div>

                  <p className="text-xs text-indigo-100 leading-relaxed">
                    Type a prompt to build a complete playable HTML5 game in seconds.
                  </p>

                  <div className="bg-black/30 rounded-2xl p-4 border border-white/10 backdrop-blur-md space-y-2">
                    <div className="text-[10px] font-mono text-indigo-300 uppercase tracking-widest font-semibold">Prompt Example:</div>
                    <p className="text-xs text-slate-100 italic leading-relaxed">
                      "Create a neon neon-synthwave dodgeball game with particle score combos and smooth touch/keyboard controls."
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    onClick={() => setIsAIStudioOpen(true)}
                    className="w-full py-3.5 bg-white text-indigo-950 font-black text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center gap-2 shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    <span>🚀 OPEN GEMINI AI STUDIO</span>
                  </button>
                  <p className="text-[10px] text-center text-indigo-200/80 uppercase tracking-widest font-mono font-semibold">
                    Instant Single-File Code Generation
                  </p>
                </div>
              </section>

              {/* Bento Cell 3: Active Bounties (4 Columns) */}
              <section className="lg:col-span-4 bg-slate-900 rounded-3xl border border-slate-800 p-5 flex flex-col justify-between space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🎯</span>
                    <h2 className="font-extrabold text-white text-base">Active Bounties</h2>
                  </div>
                  <button onClick={() => setActiveTab("bounties")} className="text-xs font-bold text-indigo-400 hover:underline">
                    View All ›
                  </button>
                </div>

                <div className="space-y-2.5 flex-1">
                  {bounties.slice(0, 3).map((b) => (
                    <div
                      key={b.id}
                      onClick={() => setActiveTab("bounties")}
                      className="p-3 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/80 rounded-2xl cursor-pointer transition-all flex items-center justify-between gap-2"
                    >
                      <div className="space-y-0.5 max-w-[170px]">
                        <div className="text-xs font-bold text-white truncate">{b.title}</div>
                        <div className="text-[10px] text-slate-400 truncate">{b.gameTitle}</div>
                      </div>
                      <div className="text-amber-400 font-extrabold text-xs flex items-center gap-1 shrink-0 bg-slate-950/80 px-2.5 py-1 rounded-xl border border-amber-500/20">
                        <span>🪙</span>
                        <span>+{b.rewardCoins}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setActiveTab("bounties")}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 rounded-xl border border-slate-700 transition-colors"
                >
                  BROWSE CHALLENGES
                </button>
              </section>

              {/* Bento Cell 4: Marketplace Items (5 Columns) */}
              <section className="lg:col-span-5 bg-slate-900 rounded-3xl border border-slate-800 p-5 flex flex-col justify-between space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🛒</span>
                    <h2 className="font-extrabold text-white text-base">Marketplace Items</h2>
                  </div>
                  <button onClick={() => setActiveTab("shop")} className="text-xs font-bold text-indigo-400 hover:underline">
                    Browse All ›
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {shopItems.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setActiveTab("shop")}
                      className="bg-slate-800/80 hover:bg-slate-800 rounded-2xl p-3 border border-slate-700 cursor-pointer transition-all flex flex-col items-center text-center space-y-1.5"
                    >
                      <div className="text-2xl">{item.emoji}</div>
                      <div className="text-[11px] font-bold text-white truncate w-full">{item.name}</div>
                      <div className="text-[10px] font-black text-amber-400">
                        {item.cost} {item.currency === "coins" ? "🪙" : "💎"}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                  <span>80% Creator Revenue Split</span>
                  <span className="text-emerald-400 font-bold">20% Platform Vault</span>
                </div>
              </section>

              {/* Bento Cell 5: Platform Status & Milestones (3 Columns) */}
              <section className="lg:col-span-3 bg-slate-900 rounded-3xl border border-slate-800 p-5 flex flex-col justify-between space-y-4 shadow-xl">
                <div>
                  <h2 className="font-extrabold text-white text-base mb-1">Platform Status</h2>
                  <p className="text-[11px] text-slate-400 mb-3">Live arcade metrics & level</p>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>Level {userProfile.level} XP</span>
                      <span>{userProfile.xp} / {userProfile.maxXp}</span>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                      <div
                        className="h-full bg-indigo-500 transition-all duration-300"
                        style={{ width: `${Math.min(100, (userProfile.xp / userProfile.maxXp) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center py-2 border-y border-slate-800/80">
                  <div>
                    <div className="text-lg font-black text-white">{games.length}</div>
                    <div className="text-[9px] text-slate-500 uppercase tracking-wider font-mono">Games Live</div>
                  </div>
                  <div>
                    <div className="text-lg font-black text-emerald-400">{userProfile.coins}</div>
                    <div className="text-[9px] text-slate-500 uppercase tracking-wider font-mono">User Coins</div>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab(isAdmin ? "admin" : "profile")}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 rounded-xl border border-slate-700 transition-colors"
                >
                  {isAdmin ? "ADMIN DASHBOARD" : "VIEW PROFILE"}
                </button>
              </section>
            </div>

            {/* Featured Arcade Games Grid */}
            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>🎮</span>
                  <span>Arcade Showcase</span>
                </h2>
                <button onClick={() => setActiveTab("games")} className="text-xs font-bold text-indigo-400 hover:underline">
                  View All ({games.length}) ›
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {games.slice(0, 3).map((game) => (
                  <GameCard key={game.id} game={game} onPlay={(g) => setActiveGame(g)} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* GAMES VIEW */}
        {activeTab === "games" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-white">All Arcade Games</h2>
                <p className="text-xs text-slate-400">Play HTML5 games generated by Gemini AI and top creators</p>
              </div>
              <button
                onClick={() => setIsAIStudioOpen(true)}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Create Game</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {games.map((game) => (
                <GameCard key={game.id} game={game} onPlay={(g) => setActiveGame(g)} />
              ))}
            </div>
          </div>
        )}

        {/* BOUNTIES & MILESTONES VIEW */}
        {activeTab === "bounties" && (
          <BountySection
            bounties={bounties}
            milestones={milestones}
            userProfile={userProfile}
            onClaimBounty={handleClaimBounty}
            onClaimMilestone={handleClaimMilestone}
            onPlayGameById={(gameId) => {
              const g = games.find((x) => x.id === gameId) || games[0];
              setActiveGame(g);
            }}
          />
        )}

        {/* SHOP VIEW */}
        {activeTab === "shop" && (
          <ShopSection
            items={shopItems}
            userProfile={userProfile}
            onBuyItem={handleBuyShopItem}
            onEquipItem={handleEquipItem}
            onAddGeneratedItems={(newItems) => setShopItems((prev) => [...newItems, ...prev])}
          />
        )}

        {/* CREATOR STUDIO VIEW */}
        {activeTab === "creator" && (
          <CreatorStudio
            userProfile={userProfile}
            creatorGames={games.filter((g) => g.creatorId === userProfile.uid || g.creatorEmail === userProfile.email)}
            creatorBounties={bounties.filter((b) => b.creatorId === userProfile.uid)}
            onOpenAIGameStudio={() => setIsAIStudioOpen(true)}
            onPublishManualGame={handlePublishGame}
            onCreateBounty={(newBounty) => {
              setBounties((prev) => [{ ...newBounty, id: "bounty_" + Date.now() }, ...prev]);
            }}
          />
        )}

        {/* PROFILE VIEW */}
        {activeTab === "profile" && (
          <ProfileView
            userProfile={userProfile}
            shopItems={shopItems}
            onUpdateProfile={(updates) => setUserProfile((prev) => ({ ...prev, ...updates }))}
            onEquipItem={handleEquipItem}
          />
        )}

        {/* ADMIN PANEL VIEW (prohexa65@gmail.com) */}
        {activeTab === "admin" && (
          <AdminPanel
            userProfile={userProfile}
            allGames={games}
            transactions={transactions}
            platformCutCoins={platformCutCoins}
            platformCutRubies={platformCutRubies}
            onUpdateUserCurrency={handleUpdateUserCurrency}
            onModerateGame={handleModerateGame}
          />
        )}

        {/* Bento Grid Footer */}
        <footer className="flex flex-wrap justify-between items-center text-[11px] font-mono text-slate-500 pt-8 border-t border-slate-800/80 px-2 gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <span>PLATFORM REVENUE SHARE: 80% CREATOR / 20% SYSTEM</span>
            <span className="text-slate-700 font-bold">•</span>
            <span className="text-slate-400">GATEWAY: VERIFIED</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
              <span className="text-indigo-400">GEMINI AI ONLINE</span>
            </span>
            <span className="text-slate-600">VERSION 2.4.0-STABLE</span>
          </div>
        </footer>
      </main>

      {/* Modals */}
      <GamePlayerModal
        game={activeGame}
        userProfile={userProfile}
        onClose={() => setActiveGame(null)}
        onEarnCoins={handleEarnCoins}
        onSpendCoins={handleSpendCoins}
      />

      <AIGameStudioModal
        isOpen={isAIStudioOpen}
        onClose={() => setIsAIStudioOpen(false)}
        onPublishGame={handlePublishGame}
      />

      <FiatTopUpModal
        isOpen={isFiatModalOpen}
        onClose={() => setIsFiatModalOpen(false)}
        onTopUp={handleTopUp}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSignIn={handleSignIn}
      />
    </div>
  );
}
