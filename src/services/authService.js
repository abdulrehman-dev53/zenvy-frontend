import axios from "axios";
// ================= REGISTER =================
export const registerUser = async (userData) => {
  const response = await axios.post(
    "/api/auth/register",
    userData
  );

  return response.data;
};
// ================= LOGIN =================
export const loginUser = async (userData) => {
  const response = await axios.post(
    "/api/auth/login",
    userData
  );
  return response.data;
};