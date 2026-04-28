const API = "/api/bills";

const getToken = () => localStorage.getItem("token") ?? "";

const authHeader = () => ({
  Authorization: `Bearer ${getToken()}`,
  "Content-Type": "application/json",
});

// ✅ Lấy tất cả bill
export const getAllBills = async () => {
  const res = await fetch(API, {
    headers: authHeader(),
  });
  if (!res.ok) throw new Error("Lỗi load bills");
  return res.json();
};

// ✅ Lấy theo user
export const getBillsByUser = async (userId) => {
  const res = await fetch(`${API}/user/${userId}`, {
    headers: authHeader(),
  });
  if (!res.ok) throw new Error("Lỗi load bill user");
  return res.json();
};

// ✅ Tạo bill
export const createBill = async (data) => {
  const res = await fetch(API, {
    method: "POST",
    headers: authHeader(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Lỗi tạo bill");
  return res.json();
};

// ✅ Update status (bạn cần viết API backend PUT /api/bills/{id}/status)
export const updateBillStatus = async (id, status) => {
  const res = await fetch(`${API}/${id}/status`, {
    method: "PUT",
    headers: authHeader(),
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error("Lỗi update status");
  return res.json();
};
// ✅ Lấy chi tiết 1 bill
export const getBillById = async (id) => {
  const res = await fetch(`${API}/${id}`, {
    headers: authHeader(),
  });
  if (!res.ok) throw new Error("Lỗi load bill detail");
  return res.json();
};