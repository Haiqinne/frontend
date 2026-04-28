const BASE_URL = "http://localhost:8080/api/images";

const getToken = () => localStorage.getItem("token") ?? "";

// Lấy ảnh theo product
export const getImagesByProduct = async (productId) => {
  const res = await fetch(`${BASE_URL}/product/${productId}`);
  return res.json();
};

// Upload ảnh
export const uploadImage = async (productId, file) => {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${BASE_URL}/upload/${productId}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
    body: formData,
  });

  return res.json();
};

// Delete ảnh
export const deleteImage = async (id) => {
  await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
};