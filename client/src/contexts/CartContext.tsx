import React, { createContext, useContext, useState, useEffect, type ReactNode } from "react";

export interface CartItem {
  fragranceId: number;
  fragranceName: string;
  brand: string;
  size: string;
  price: number;
  quantity: number;
  imageUrl?: string | null;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (fragranceId: number, size: string) => void;
  updateQuantity: (fragranceId: number, size: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalAmount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem("sa-scents-cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("sa-scents-cart", JSON.stringify(items));
  }, [items]);

  const addItem = (newItem: CartItem) => {
    setItems((prev) => {
      const existing = prev.find(
        (item) => item.fragranceId === newItem.fragranceId && item.size === newItem.size
      );
      if (existing) {
        return prev.map((item) =>
          item.fragranceId === newItem.fragranceId && item.size === newItem.size
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        );
      }
      return [...prev, newItem];
    });
  };

  const removeItem = (fragranceId: number, size: string) => {
    setItems((prev) => prev.filter((item) => !(item.fragranceId === fragranceId && item.size === size)));
  };

  const updateQuantity = (fragranceId: number, size: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(fragranceId, size);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.fragranceId === fragranceId && item.size === size ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalAmount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
