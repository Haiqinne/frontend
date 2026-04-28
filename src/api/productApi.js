const BASE_URL = "http://localhost:8080/api/products";

const getToken = () => localStorage.getItem("token") ?? "";

const authHeader = () => ({
  Authorization: `Bearer ${getToken()}`,
  "Content-Type": "application/json",
});

// 🔥 helper tránh crash JSON
const safeJson = async (res) => {
  if (!res.ok) {
    console.error("API lỗi:", res.status);
    return null;
  }

  const text = await res.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch (e) {
    console.error("JSON parse lỗi:", e);
    return null;
  }
};

// 1. Lấy tất cả (không phân trang)
export const getAllProducts = async () => {
  const res = await fetch(BASE_URL);
  return (await safeJson(res)) || [];
};

// 2. Lấy tất cả (có phân trang)
export const getProductsPage = async (page = 0, size = 10) => {
  const res = await fetch(`${BASE_URL}?page=${page}&size=${size}`);
  return (await safeJson(res)) || { content: [] };
};

// 3. Lấy chi tiết
export const getProductById = async (id) => {
  const res = await fetch(`${BASE_URL}/${id}`);
  return await safeJson(res);
};

// 4. Lấy theo GENRE
export const getProductsByGenre = async (genreId, page = 0, size = 10) => {
  const res = await fetch(
    `${BASE_URL}/genre/${genreId}?page=${page}&size=${size}`
  );
  return (await safeJson(res)) || { content: [] };
};

// 5. Search
export const searchProducts = async (
  keyword = "",
  year = null,
  page = 0,
  size = 10
) => {
  let url = `${BASE_URL}/search?page=${page}&size=${size}`;

  if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
  if (year) url += `&year=${year}`;

  const res = await fetch(url);
  return (await safeJson(res)) || { content: [] };
};

// 6. ✅ New arrivals (FIX URL)
export const getNewArrivals = async () => {
  const res = await fetch(`${BASE_URL}/new-arrivals`);
  return (await safeJson(res)) || [];
};

// 7. Create
export const createProduct = async (data) => {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: authHeader(),
    body: JSON.stringify(data),
  });
  return await safeJson(res);
};

// 8. Update
export const updateProduct = async (id, data) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: authHeader(),
    body: JSON.stringify(data),
  });
  return await safeJson(res);
};

// 9. Delete
export const deleteProduct = async (id) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  if (!res.ok) {
    console.error("Delete lỗi:", res.status);
  }
};