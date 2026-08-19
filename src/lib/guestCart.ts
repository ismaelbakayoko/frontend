const STORAGE_KEY = 'marketplace-guest-cart';

export interface GuestCartItem {
  productId: string;
  quantity: number;
}

// Panier local pour un visiteur non connecté (voir ProductDetailPage) : évite de perdre le
// produit visé en le renvoyant vers /login. Fusionné avec le panier serveur juste après
// connexion/inscription (voir useAuth.ts), puis vidé.
export function getGuestCart(): GuestCartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as GuestCartItem[]) : [];
  } catch {
    return [];
  }
}

export function getGuestCartCount(): number {
  return getGuestCart().reduce((sum, item) => sum + item.quantity, 0);
}

export function addGuestCartItem(productId: string, quantity: number): void {
  const items = getGuestCart();
  const existing = items.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    items.push({ productId, quantity });
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function clearGuestCart(): void {
  localStorage.removeItem(STORAGE_KEY);
}
