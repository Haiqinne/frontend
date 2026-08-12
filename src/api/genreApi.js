const BASE_URL = "http://localhost:8080/api/genres";

const getToken = () => localStorage.getItem("token") ?? "";

const authHeader = () => ({
  Authorization: `Bearer ${getToken()}`,
  "Content-Type": "application/json",
});

// GET ALL
export const getGenres = async () => {
  const res = await fetch(BASE_URL);
  if (!res.ok) throw new Error("Fetch genres failed");
  return res.json();
};

// CREATE
export const createGenre = async (data) => {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: authHeader(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Create genre failed");
  return res.json();
};

// UPDATE
export const updateGenre = async (id, data) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: authHeader(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Update genre failed");
  return res.json();
};

// DELETE
export const deleteGenre = async (id) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
    headers: authHeader(),
  });
  if (!res.ok) throw new Error("Delete genre failed");
};
