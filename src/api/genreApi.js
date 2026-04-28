const BASE_URL = "http://localhost:8080/api/genres";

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
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Create genre failed");
  return res.json();
};

// UPDATE
export const updateGenre = async (id, data) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Update genre failed");
  return res.json();
};

// DELETE
export const deleteGenre = async (id) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Delete genre failed");
};