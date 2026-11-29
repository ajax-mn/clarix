import axios from "axios";

const API = axios.create({
  baseURL: "/api",
});

export const sendMessage = (message, history = []) =>
  API.post("/chat", { message, history });

export const uploadFile = (file, category) => {
  const form = new FormData();
  form.append("file", file);
  form.append("category", category);
  return API.post("/upload", form);
};

export const getFiles = () => API.get("/files");
export const deleteFile = (category, filename) => API.delete(`/files/${category}/${encodeURIComponent(filename)}`);
export const getProfile = () => API.get("/profile");
export const saveProfile = (data) => API.post("/profile", data);
export const getDashboard = () => API.get("/dashboard");