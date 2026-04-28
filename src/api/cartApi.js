const API = "/api/cart";

const getToken = () => localStorage.getItem("token") ?? "";

const authHeader = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

// ================= GET CART =================
export const getCart = async () => {
  const res = await fetch(API, {
    method: "GET",
    headers: authHeader(),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Load cart thất bại");
  }
  return res.json();
};

// ================= ADD TO CART =================
// userId KHÔNG cần truyền — backend tự lấy từ JWT token
export const addToCart = async (productId, quantity) => {
  const pid = Number(productId);
  if (!pid || isNaN(pid)) throw new Error("ProductId không hợp lệ");

  const res = await fetch(`${API}/add`, {
    method: "POST",
    headers: authHeader(),
    body: JSON.stringify({
      productId: pid,
      quantity:  Number(quantity),
    }),
  });

  if (!res.ok) {
    // Đọc message lỗi từ backend (vd: "Vượt quá tồn kho...")
    const text = await res.text();
    throw new Error(text || "Thêm vào giỏ thất bại");
  }

  // ✅ Trả về ShoppingCartDTO mới (controller đã cập nhật)
  return res.json();
};

// ================= UPDATE CART =================
export const updateCart = async (productId, quantity) => {
  const res = await fetch(`${API}/update`, {
    method: "PUT",
    headers: authHeader(),
    body: JSON.stringify({
      productId: Number(productId),
      quantity:  Number(quantity),
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Cập nhật giỏ thất bại");
  }
  return res.json();
};

// ================= REMOVE ITEM =================
export const removeItem = async (productId) => {
  const res = await fetch(`${API}/${productId}`, {
    method: "DELETE",
    headers: authHeader(),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Xóa sản phẩm thất bại");
  }
  return res.json();
};

// ================= CLEAR CART =================
export const clearCart = async () => {
  const res = await fetch(`${API}/clear`, {
    method: "DELETE",
    headers: authHeader(),
  });
  if (!res.ok) throw new Error("Xóa giỏ hàng thất bại");
};

// ================= CART COUNT =================
export const getCartCount = async () => {
  const res = await fetch(`${API}/count`, {
    method: "GET",
    headers: authHeader(),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Lấy số lượng giỏ hàng thất bại");
  }

  return res.json(); // number
};