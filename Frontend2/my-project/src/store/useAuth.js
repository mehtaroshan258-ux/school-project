import { create } from "zustand";

const useAuth = create((set) => ({
  token: localStorage.getItem("token") || "",
  role: localStorage.getItem("role") || "",

  login: (token, role) => {
    localStorage.setItem("token", token);
    localStorage.setItem("role", role);
    set({ token, role });
  },

  logout: () => {
    localStorage.clear();
    set({ token: "", role: "" });
  }
}));

export default useAuth;