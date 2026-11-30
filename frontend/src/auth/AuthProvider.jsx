import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext.js";
// * as authApi = alle exports van auth.js samen onder één naam: authApi.login, authApi.getMe, ...
import * as authApi from "../api/auth.js";

// De provider bewaart de gebruiker en deelt hem met alles wat erbinnen staat.
// { children } = alles wat tussen <AuthProvider> en </AuthProvider> staat (in main.jsx: <App />)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);         // null = niet ingelogd
  const [checking, setChecking] = useState(true);  // bezig met controleren bij het opstarten

  // Vraag de API wie er ingelogd is (de cookie gaat automatisch mee)
  async function refreshUser() {
    try {
      const me = await authApi.getMe(); // 200 → { email, roles }
      setUser(me);
    } catch {
      setUser(null);                    // 401 → niemand ingelogd
    }
  }

  // Bij het opstarten (ook na verversen): aanmeldstatus ophalen.
  // setUser/setChecking staan in .then/.catch/.finally: pas NA het antwoord van de API.
  useEffect(() => {
    authApi
      .getMe()
      .then(me => setUser(me))            // 200 → ingelogd
      .catch(() => setUser(null))         // 401 → niet ingelogd
      .finally(() => setChecking(false)); // altijd: klaar met controleren
  }, []);

  // Inloggen: eerst de API (zet de cookie), dan opnieuw ophalen wie we zijn
  async function login(gegevens) {
    await authApi.login(gegevens);
    await refreshUser();
  }

  // Registreren: account maken (de pagina logt daarna zelf in)
  async function register(gegevens) {
    await authApi.register(gegevens);
  }

  // Uitloggen: API wist de cookie, en wij vergeten de gebruiker
  async function logout() {
    await authApi.logout();
    setUser(null);
  }

  // Mag deze gebruiker beheren? Alleen bij rol Editor of Admin.
  // .some = true als minstens één rol klopt;  user?. = veilig als user null is;  ?? false = dan false
  const canEdit = user?.roles.some(rol => rol === "Editor" || rol === "Admin") ?? false;

  // Alles delen met de rest van de app
  return (
    <AuthContext.Provider value={{ user, checking, canEdit, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
