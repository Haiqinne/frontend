const API = "/api";

const getToken = () => localStorage.getItem("token") ?? "";

const authHeader = () => ({
  Authorization: `Bearer ${getToken()}`,
  "Content-Type": "application/json",
});

/* ── GET ALL (admin ManageReviews) ── */
export const getAllReviews = async () => {
  const res = await fetch(`${API}/reviews`, {
    headers: authHeader(),
  });
  if (!res.ok) throw new Error("Lỗi load reviews");
  return res.json();
};

/* ── GET BY PRODUCT (ProductDetail) ── */
export const getReviewsByProduct = async (productId) => {
  const res = await fetch(`${API}/reviews/product/${productId}`);
  if (!res.ok) throw new Error("Lỗi load review");
  return res.json();
};

/* ── CREATE ── */
export const createReview = async (data) => {
  const res = await fetch(`${API}/reviews`, {
    method: "POST",
    headers: authHeader(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Tạo review thất bại");
  return res.json();
};

/* ── DELETE ── */
export const deleteReview = async (id) => {
  const res = await fetch(`${API}/reviews/${id}`, {
    method: "DELETE",
    headers: authHeader(),
  });
  if (!res.ok) throw new Error("Xóa thất bại");
};

/* ── UPDATE STATUS (optional) ── */
export const updateReviewStatus = async (id, status) => {
  const res = await fetch(`${API}/reviews/${id}/status`, {
    method: "PUT",
    headers: authHeader(),
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error("Update status lỗi");
  return res.json();
};