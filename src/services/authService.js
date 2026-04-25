import axios from "axios";

const BASE_URL = `${import.meta.env.VITE_API_URL}/api`;

// ================= REGISTER =================
export const registerUser = async (userData) => {
  const response = await axios.post(
    `${BASE_URL}/auth/register`,
    userData
  );
  return response.data;
};

// ================= LOGIN =================
export const loginUser = async (userData) => {
  const response = await axios.post(
    `${BASE_URL}/auth/login`,
    userData
  );
  return response.data;
};