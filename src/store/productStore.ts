// src/store/productStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';

export interface Product {
  id: string;
  sellerName: string;
  brand: string;
  name: string;
  price: number;
  stock: number;
  shippingDays: number;
  avgRating: number;
  ratingCount: number;
  wins: number;
  attempts: number;
}

export interface CompareSession {
  id: string;
  groupKey: string;
  buyerName: string;
  lockedProductIds: string[];
  status: 'active' | 'completed';
  winnerId?: string;
  timestamp: number;
}

// 1. Score Formula (Requirement 3.5)
export const calculateScore = (p: Product) => {
  const stockBonus = p.stock > 0 ? 5 : -9999;
  return (p.avgRating * 20) + (p.wins * 10) + (p.attempts * 2) - (p.price * 0.01) - (p.shippingDays * 1) + stockBonus;
};

// 2. Normalization Logic
export const getGroupKey = (brand: string, name: string) => {
  const normalize = (s: string) => s.toLowerCase().trim().replace(/[.,-]/g, '').replace(/\s+/g, ' ');
  return `${normalize(brand)} | ${normalize(name)}`;
};

// 3. Grouping Selector (Fixes the "groups" error in Dashboard)
export const selectGroups = (products: Product[]) => {
  const groupsMap: Record<string, Product[]> = {};
  products.forEach((p) => {
    const key = getGroupKey(p.brand, p.name);
    if (!groupsMap[key]) groupsMap[key] = [];
    groupsMap[key].push(p);
  });

  return Object.entries(groupsMap).map(([key, items]) => {
    const sorted = [...items].sort((a, b) => calculateScore(b) - calculateScore(a));
    return {
      name: key,
      productIds: items.map(p => p.id),
      topProducts: sorted.slice(0, 2) // Always identify Top 2
    };
  });
};

interface ProductStore {
  products: Product[];
  activeLocks: Record<string, string>;
  sessions: CompareSession[];
  notifications: string[];
  addProduct: (product: Omit<Product, 'id' | 'avgRating' | 'ratingCount' | 'wins' | 'attempts'>) => void;
  startComparison: (groupKey: string, buyerName: string, productIds: string[]) => string;
  submitRating: (sessionId: string, ratings: Record<string, number>) => void;
}

export const useProductStore = create<ProductStore>()(
  persist(
    (set, get) => ({
      products: [],
      activeLocks: {},
      sessions: [],
      notifications: [],

      addProduct: (pData) => {
        const newProd: Product = {
          ...pData,
          id: nanoid(),
          avgRating: 4.2, ratingCount: 0, wins: 0, attempts: 0
        };
        set(state => ({
          products: [...state.products, newProd],
          notifications: [`New product "${newProd.name}" added!`, ...state.notifications].slice(0, 20)
        }));
      },

      startComparison: (groupKey, buyerName, productIds) => {
        const sessionId = nanoid();
        set(state => ({
          activeLocks: { ...state.activeLocks, [groupKey]: buyerName },
          products: state.products.map(p => 
            productIds.includes(p.id) ? { ...p, attempts: p.attempts + 1 } : p
          ),
          sessions: [{
            id: sessionId, groupKey, buyerName, lockedProductIds: productIds,
            status: 'active', timestamp: Date.now()
          }, ...state.sessions]
        }));
        return sessionId;
      },

      submitRating: (sessionId, ratings) => {
        const state = get();
        const session = state.sessions.find(s => s.id === sessionId);
        if (!session) return;

        const sessionProducts = state.products.filter(p => session.lockedProductIds.includes(p.id));
        const winnerId = [...sessionProducts].sort((a, b) => calculateScore(b) - calculateScore(a))[0]?.id;

        set(state => ({
          products: state.products.map(p => {
            const rating = ratings[p.id];
            if (!rating) return p;
            const newAvg = (p.avgRating * p.ratingCount + rating) / (p.ratingCount + 1);
            return {
              ...p,
              avgRating: newAvg,
              ratingCount: p.ratingCount + 1,
              wins: p.id === winnerId ? p.wins + 1 : p.wins
            };
          }),
          sessions: state.sessions.map(s => s.id === sessionId ? { ...s, status: 'completed', winnerId } : s),
          activeLocks: (() => {
            const next = { ...state.activeLocks };
            delete next[session.groupKey];
            return next;
          })()
        }));
      }
    }),
    { name: 'marketplace-storage' }
  )
);