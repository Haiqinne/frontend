const API = "/api/dashboard";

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

  return res.json();
};

// =======================
// GET DASHBOARD (ALL DATA)
// =======================
export const getDashboard = async () => {
  const res = await fetch(API, {
    headers: authHeader(),
  });
  return handleResponse(res);
};

// =======================
// (OPTIONAL) GET SUMMARY
// =======================
export const getDashboardSummary = async () => {
  const res = await fetch(`${API}`, {
    headers: authHeader(),
  });

  const data = await handleResponse(res);
  return {
    totalOrders: data.totalOrders,
    totalProducts: data.totalProducts,
    totalCustomers: data.totalCustomers,
    totalRevenue: data.totalRevenue,
  };
};

// =======================
// (OPTIONAL) GET RECENT ORDERS
// =======================
export const getRecentOrders = async () => {
  const res = await fetch(`${API}`, {
    headers: authHeader(),
  });

  const data = await handleResponse(res);
  return data.recentOrders;
};

// =======================
// (OPTIONAL) GET ACTIVITIES
// =======================
export const getActivities = async () => {
  const res = await fetch(`${API}`, {
    headers: authHeader(),
  });

  const data = await handleResponse(res);
  return data.activities;
};