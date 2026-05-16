const API = "/api/users";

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

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Request failed");
  }

  const text = await res.text();

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

// =======================
// GET ALL USERS
// =======================
export const getAllUsers = async () => {
  const res = await fetch(API, {
    headers: authHeader(),
  });
  return handleResponse(res);
};

// =======================
// GET USER BY ID
// =======================
export const getUserById = async (id) => {
  const res = await fetch(`${API}/${id}`, {
    headers: authHeader(),
  });
  return handleResponse(res);
};

// =======================
// CREATE USER
// =======================
export const createUser = async (data) => {
  const res = await fetch(API, {
    method: "POST",
    headers: authHeader(),
    body: JSON.stringify(data),
    // { username, email, password, role }
  });
  return handleResponse(res);
};

// =======================
// UPDATE USER
// =======================
export const updateUser = async (id, data) => {
  const res = await fetch(`${API}/${id}`, {
    method: "PUT",
    headers: authHeader(),
    body: JSON.stringify(data),
  });
  return handleResponse(res);
};

// =======================
// DELETE USER
// =======================
export const deleteUser = async (id) => {
  const res = await fetch(`${API}/${id}`, {
    method: "DELETE",
    headers: authHeader(),
  });

  if (!res.ok) throw new Error("Delete failed");
};
// =======================
// CHANGE PASSWORD
// =======================
export const changePassword = async (id, data) => {
  const res = await fetch(`${API}/${id}/change-password`, {
    method: "PUT",
    headers: authHeader(),
    body: JSON.stringify(data),
    /*
      {
        oldPassword,
        newPassword,
        confirmPassword
      }
    */
  });

  return handleResponse(res);
};