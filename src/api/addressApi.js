const API = "/api/addresses";

const getToken = () => localStorage.getItem("token") ?? "";

const authHeader = () => {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

const handleResponse = async (res) => {
  if (res.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  if (!res.ok) throw new Error("Request failed");
  return res.json();
};

// =======================
// CREATE
// =======================
export const createAddress = async (data) => {
  const res = await fetch(API, {
    method: "POST",
    headers: authHeader(),
    body: JSON.stringify(data),
  });
  return handleResponse(res);
};

// =======================
// GET BY USER
// =======================
export const getAddressByUser = async (userId) => {
  const res = await fetch(`${API}/user/${userId}`, {
    headers: authHeader(),
  });
  return handleResponse(res);
};

// =======================
// GET BY ID
// =======================
export const getAddressById = async (id) => {
  const res = await fetch(`${API}/${id}`, {
    headers: authHeader(),
  });
  return handleResponse(res);
};

// =======================
// UPDATE
// =======================
export const updateAddress = async (id, data) => {
  const res = await fetch(`${API}/${id}`, {
    method: "PUT",
    headers: authHeader(),
    body: JSON.stringify(data),
  });
  return handleResponse(res);
};

// =======================
// DELETE
// =======================
export const deleteAddress = async (id) => {
  const res = await fetch(`${API}/${id}`, {
    method: "DELETE",
    headers: authHeader(),
  });
  if (!res.ok) throw new Error("Delete failed");
};