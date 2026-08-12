const BASE_URL = "http://localhost:8080/api/categories";

const getToken = () => localStorage.getItem("token") ?? "";

const authHeader = () => ({
  Authorization: `Bearer ${getToken()}`,
  "Content-Type": "application/json",
});

// GET all
export const getCategories = async () => {
  const res = await fetch(BASE_URL);
  return res.json();
};

// CREATE
export const createCategory = async (data) => {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: authHeader(),
    body: JSON.stringify(data),
  });
  return res.json();
};

// UPDATE
export const updateCategory = async (id, data) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: authHeader(),
    body: JSON.stringify(data),
  });
  return res.json();
};

// DELETE
export const deleteCategory = async (id) => {
  await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
    headers: authHeader(),
  });
};
