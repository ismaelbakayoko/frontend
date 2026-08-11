import { create } from 'zustand';

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  vendorId: string;
  vendorName: string;
  unitPrice: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  setItems: (items: CartItem[]) => void;
  clear: () => void;
}

// Miroir local du panier persistant côté serveur (cart_items), utilisé pour un affichage
// instantané ; la source de vérité reste l'API (voir CartModule côté backend).
export const useCartStore = create<CartState>((set) => ({
  items: [],
  setItems: (items) => set({ items }),
  clear: () => set({ items: [] }),
}));
