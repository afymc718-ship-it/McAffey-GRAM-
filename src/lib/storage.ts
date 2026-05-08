import { UserProfile, Message, Flashcard, Memory, Streak } from "../types";
import { format, isYesterday, isToday, parseISO } from "date-fns";

const STORAGE_KEY = "scholar_buddy_profile";

const DEFAULT_PROFILE: UserProfile = {
  uid: "local-user",
  displayName: "Student",
  email: "",
  streak: { current: 0, lastActivity: "", best: 0 },
  memories: [],
  flashcards: [],
  createdAt: new Date().toISOString(),
};

export const storage = {
  getProfile: (): UserProfile => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return DEFAULT_PROFILE;
    try {
      return JSON.parse(saved);
    } catch (e) {
      return DEFAULT_PROFILE;
    }
  },

  saveProfile: (profile: UserProfile) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  },

  updateStreak: () => {
    const profile = storage.getProfile();
    const now = new Date();
    const today = format(now, "yyyy-MM-dd");
    const lastActivity = profile.streak.lastActivity ? format(parseISO(profile.streak.lastActivity), "yyyy-MM-dd") : "";

    if (lastActivity === today) return profile;

    let newStreak = profile.streak.current;
    if (isYesterday(parseISO(profile.streak.lastActivity || "1970-01-01"))) {
      newStreak += 1;
    } else {
      newStreak = 1;
    }

    const updatedProfile = {
      ...profile,
      streak: {
        current: newStreak,
        lastActivity: now.toISOString(),
        best: Math.max(newStreak, profile.streak.best),
      },
    };

    storage.saveProfile(updatedProfile);
    return updatedProfile;
  },

  addMemory: (memory: Omit<Memory, "id" | "createdAt">) => {
    const profile = storage.getProfile();
    const newMemory: Memory = {
      ...memory,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    profile.memories = [newMemory, ...profile.memories];
    storage.saveProfile(profile);
    return newMemory;
  },

  addFlashcards: (cards: { front: string, back: string }[]) => {
    const profile = storage.getProfile();
    const newCards: Flashcard[] = cards.map(c => ({
      ...c,
      id: Math.random().toString(36).substr(2, 9),
      nextReview: new Date().toISOString(),
      interval: 0,
      easeFactor: 2.5,
    }));
    profile.flashcards = [...newCards, ...profile.flashcards];
    storage.saveProfile(profile);
    return newCards;
  },
  
  getMessages: (): Message[] => {
    const saved = localStorage.getItem("scholar_buddy_messages");
    return saved ? JSON.parse(saved) : [];
  },
  
  saveMessages: (messages: Message[]) => {
    localStorage.setItem("scholar_buddy_messages", JSON.stringify(messages));
  }
};
