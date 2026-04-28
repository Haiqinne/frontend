const BASE_URL = "http://localhost:8080/api/authors";

// =======================
// GET ALL
// =======================
export const getAuthors = async () => {
  const res = await fetch(BASE_URL);
  if (!res.ok) throw new Error("Fetch authors failed");
  return res.json();
};

// =======================
// GET BY ID
// =======================
export const getAuthorById = async (id) => {
  const res = await fetch(`${BASE_URL}/${id}`);
  if (!res.ok) throw new Error("Fetch author failed");
  return res.json();
};

// =======================
// CREATE
// =======================
export const createAuthor = async (data) => {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Create author failed");
  return res.json();
};

// =======================
// UPDATE
// =======================
export const updateAuthor = async (id, data) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Update author failed");
  return res.json();
};

// =======================
// DELETE
// =======================
export const deleteAuthor = async (id) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Delete author failed");
};