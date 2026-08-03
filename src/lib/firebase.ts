import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
  increment,
  serverTimestamp
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";
import { Game, Bounty, ShopItem, UserProfile } from "../types";
import { INITIAL_GAMES, INITIAL_BOUNTIES, INITIAL_SHOP_ITEMS } from "../data/initialData";

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Firestore (with custom databaseId if configured)
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

// Helper for Google Sign-In
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error: any) {
    console.error("Google Sign-In Error:", error);
    throw error;
  }
};

// Helper for Email/Password Sign-In or Sign-Up
export const signInWithEmail = async (email: string, pass: string) => {
  try {
    const result = await signInWithEmailAndPassword(auth, email, pass);
    return result.user;
  } catch (error: any) {
    // If user doesn't exist, auto sign up for convenience
    if (error.code === "auth/user-not-found" || error.code === "auth/invalid-credential") {
      try {
        const newResult = await createUserWithEmailAndPassword(auth, email, pass);
        return newResult.user;
      } catch (signUpErr) {
        throw signUpErr;
      }
    }
    throw error;
  }
};

export const signUpWithEmail = async (email: string, pass: string) => {
  const result = await createUserWithEmailAndPassword(auth, email, pass);
  return result.user;
};

export const signOutUser = async () => {
  await firebaseSignOut(auth);
};

// Seed Initial Data if Collections are Empty
export const seedInitialFirestoreData = async () => {
  try {
    // Seed Games
    const gamesSnap = await getDocs(collection(db, "games"));
    if (gamesSnap.empty) {
      for (const game of INITIAL_GAMES) {
        await setDoc(doc(db, "games", game.id), game);
      }
      console.log("Seeded initial games into Firestore");
    }

    // Seed Bounties
    const bountiesSnap = await getDocs(collection(db, "bounties"));
    if (bountiesSnap.empty) {
      for (const bounty of INITIAL_BOUNTIES) {
        await setDoc(doc(db, "bounties", bounty.id), bounty);
      }
      console.log("Seeded initial bounties into Firestore");
    }

    // Seed Shop Items
    const shopSnap = await getDocs(collection(db, "shopItems"));
    if (shopSnap.empty) {
      for (const item of INITIAL_SHOP_ITEMS) {
        await setDoc(doc(db, "shopItems", item.id), item);
      }
      console.log("Seeded initial shop items into Firestore");
    }
  } catch (err) {
    console.warn("Firestore seed note:", err);
  }
};

// Listen to Realtime Games
export const subscribeToGames = (callback: (games: Game[]) => void) => {
  const gamesCol = collection(db, "games");
  return onSnapshot(
    gamesCol,
    (snapshot) => {
      const gamesList: Game[] = [];
      snapshot.forEach((docSnap) => {
        gamesList.push({ id: docSnap.id, ...docSnap.data() } as Game);
      });
      // Sort newest first
      gamesList.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      callback(gamesList);
    },
    (err) => {
      console.error("Firestore subscribeToGames error:", err);
    }
  );
};

// Save / Publish a Game
export const saveGameToFirestore = async (game: Game) => {
  const gameRef = doc(db, "games", game.id);
  await setDoc(gameRef, {
    ...game,
    createdAt: game.createdAt || new Date().toISOString()
  }, { merge: true });
};

// Increment Game Play count
export const incrementGamePlays = async (gameId: string) => {
  try {
    const gameRef = doc(db, "games", gameId);
    await updateDoc(gameRef, { plays: increment(1) });
  } catch (err) {
    console.error("Error incrementing game plays:", err);
  }
};

// Toggle Game Like
export const incrementGameLikes = async (gameId: string) => {
  try {
    const gameRef = doc(db, "games", gameId);
    await updateDoc(gameRef, { likes: increment(1) });
  } catch (err) {
    console.error("Error incrementing game likes:", err);
  }
};

// Listen to Bounties
export const subscribeToBounties = (callback: (bounties: Bounty[]) => void) => {
  return onSnapshot(collection(db, "bounties"), (snapshot) => {
    const list: Bounty[] = [];
    snapshot.forEach((docSnap) => {
      list.push({ id: docSnap.id, ...docSnap.data() } as Bounty);
    });
    callback(list);
  });
};

// Save / Create Bounty
export const saveBountyToFirestore = async (bounty: Bounty) => {
  const bountyRef = doc(db, "bounties", bounty.id);
  await setDoc(bountyRef, bounty, { merge: true });
};

// Listen to Shop Items
export const subscribeToShopItems = (callback: (items: ShopItem[]) => void) => {
  return onSnapshot(collection(db, "shopItems"), (snapshot) => {
    const list: ShopItem[] = [];
    snapshot.forEach((docSnap) => {
      list.push({ id: docSnap.id, ...docSnap.data() } as ShopItem);
    });
    callback(list);
  });
};

// Save Shop Item
export const saveShopItemToFirestore = async (item: ShopItem) => {
  const itemRef = doc(db, "shopItems", item.id);
  await setDoc(itemRef, item, { merge: true });
};

// Get or Create User Profile in Firestore
export const getUserProfileFromFirestore = async (uid: string): Promise<UserProfile | null> => {
  try {
    const userRef = doc(db, "users", uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    return null;
  } catch (err) {
    console.error("Error fetching user profile:", err);
    return null;
  }
};

export const syncUserProfileToFirestore = async (profile: UserProfile) => {
  if (!profile.uid) return;
  const currentUser = auth.currentUser;
  
  // Skip Firestore write if client is not authenticated with Firebase Auth or uid mismatch
  if (!currentUser) {
    return;
  }
  if (currentUser.uid !== profile.uid && currentUser.email?.toLowerCase() !== "prohexa65@gmail.com") {
    return;
  }

  try {
    const userRef = doc(db, "users", profile.uid);
    await setDoc(userRef, profile, { merge: true });
  } catch (err: any) {
    if (err?.code === "permission-denied") {
      console.warn("Firestore user sync note: Auth permission required to write user record.");
    } else {
      console.error("Error syncing user profile to Firestore:", err);
    }
  }
};
