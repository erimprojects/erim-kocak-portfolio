import { useContext } from "react";
import { AuthContext } from "./AuthContext.js";

// Hook om in elk component te lezen wie er ingelogd is:
// const { user, canEdit, login, logout } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
