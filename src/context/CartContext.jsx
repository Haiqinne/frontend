import { createContext, useState, useEffect, useCallback, useContext } from "react";
import {
  getCart,
  addToCart   as apiAddToCart,
  updateCart  as apiUpdateCart,
  removeItem  as apiRemoveItem,
  clearCart   as apiClearCart,
} from "../api/cartApi";

/*
  ShoppingCartDTO từ backend:
  {
    shoppingCartId, userId, description,
    items: [ { productId, productName, price, quantity, total } ],
    totalMoney
  }

  CartContext cung cấp:
  - cart         : ShoppingCartDTO | null
  - cartCount    : tổng quantity (hiển thị trên icon)
  - loading      : đang fetch
  - fetchCart()  : reload từ server
  - addItem()    : thêm SP → cập nhật ngay không cần reload
  - updateItem() : đổi qty
  - removeItem() : xóa 1 SP
  - clearCart()  : xóa hết
*/

export const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cart,    setCart]    = useState(null);   // ShoppingCartDTO
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  /* ── Tổng số lượng items (hiển thị trên icon header) ── */
  const cartCount = cart?.items?.reduce((sum, i) => sum + (i.quantity ?? 0), 0) ?? 0;

  /* ── Load cart từ server ── */
  const fetchCart = useCallback(async () => {
    if (!localStorage.getItem("token")) { setCart(null); return; }
    setLoading(true);
    try {
      const data = await getCart();
      setCart(data);
    } catch {
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, []);

  /* Load khi mount hoặc token thay đổi */
  useEffect(() => {
    fetchCart();
  }, [token, fetchCart]);

  /* ── Thêm sản phẩm → backend trả cart mới → cập nhật state ngay ── */
  const addItem = useCallback(async (productId, quantity = 1) => {
    const newCart = await apiAddToCart(Number(productId), Number(quantity));
    setCart(newCart); // cập nhật ngay → Header tự re-render
    return newCart;
  }, []);

  /* ── Cập nhật số lượng ── */
  const updateItem = useCallback(async (productId, quantity) => {
    const newCart = await apiUpdateCart(Number(productId), Number(quantity));
    setCart(newCart);
    return newCart;
  }, []);

  /* ── Xóa 1 sản phẩm ── */
  const removeCartItem = useCallback(async (productId) => {
    const newCart = await apiRemoveItem(Number(productId));
    setCart(newCart);
    return newCart;
  }, []);

  /* ── Xóa toàn bộ giỏ ── */
  const clearAll = useCallback(async () => {
    await apiClearCart();
    setCart(prev => prev ? { ...prev, items: [], totalMoney: 0 } : null);
  }, []);

  return (
    <CartContext.Provider value={{
      cart,
      cartCount,
      loading,
      fetchCart,
      addItem,
      updateItem,
      removeCartItem,
      clearAll,
    }}>
      {children}
    </CartContext.Provider>
  );
};

/* Hook tiện lợi */
export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
};