const BASE_URL = "http://localhost:8080/api/promotions";

const getToken = () => localStorage.getItem("token");

// ===== PROMOTION =====
export const getAllPromotions = async () => {
  const res = await fetch(BASE_URL, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error("Load promotions failed");
  return res.json();
};

export const createPromotion = async (data) => {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Create failed");
  return res.json();
};

export const updatePromotion = async (id, data) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) throw new Error("Update failed");
  return res.json();
};

export const deletePromotion = async (id) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error("Delete failed");
};

// ===== APPLY PRODUCT =====
export const applyPromotion = async (data) => {
  const res = await fetch(`${BASE_URL}/apply`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Apply failed");
};

// ===== PRODUCTS =====
export const searchProducts = async (keyword) => {
  const res = await fetch(`http://localhost:8080/api/products?keyword=${keyword}`);
  return res.json();
};