export interface Game {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: "Easy" | "Medium" | "Hard" | "Extreme";
  thumbnailEmoji: string;
  thumbnailURL?: string;
  html: string;
  creatorId: string;
  creatorName: string;
  creatorEmail?: string;
  verified: boolean;
  verificationScore?: number;
  verificationBadge?: string;
  contentRating?: string;
  plays: number;
  likes: number;
  createdAt: string;
}

export interface Bounty {
  id: string;
  gameId: string;
  gameTitle: string;
  title: string;
  rules: string;
  difficulty: "Easy" | "Medium" | "Hard" | "Extreme" | "Weekly";
  rewardCoins: number;
  rewardRubies?: number;
  active: boolean;
  creatorId: string;
  claimedBy?: string;
}

export interface ShopItem {
  id: string;
  name: string;
  type: "banners" | "glows" | "badges" | "powerups";
  cost: number;
  currency: "coins" | "rubies";
  description: string;
  emoji: string;
  gradient?: string;
  creatorId?: string; // If item is created by a creator, 80% goes to creator, 20% to admin
  creatorName?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  username: string;
  photoURL: string;
  bannerURL: string;
  level: number;
  xp: number;
  maxXp: number;
  coins: number;
  rubies: number;
  bountyPoints: number;
  gamesPlayed: number;
  creatorEarnings: {
    coins: number;
    rubies: number;
  };
  inventory: {
    banners: string[];
    glows: string[];
    badges: string[];
    powerups: string[];
  };
  equipped: {
    banner: string;
    glow: string;
    badge: string;
  };
  dailyStreak: number;
  lastDailyClaim: string | null;
  milestonesCompleted: string[];
}

export interface PlatformMilestone {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  rewardRubies: number;
  icon: string;
  targetCount: number;
  currentProgressKey: keyof Pick<UserProfile, "gamesPlayed" | "bountyPoints" | "level"> | "custom";
}

export interface Transaction {
  id: string;
  userId: string;
  userEmail: string;
  type: "SHOP_BUY" | "ADMIN_GRANT" | "BOUNTY_CLAIM" | "FIAT_PURCHASE" | "MILESTONE_CLAIM";
  itemTitle: string;
  amountCoins: number;
  amountRubies: number;
  creatorShareCoins?: number;
  creatorShareRubies?: number;
  platformShareCoins?: number;
  platformShareRubies?: number;
  timestamp: string;
}
