import { createContext } from "react";

// De gedeelde opslagplek voor de ingelogde gebruiker.
// Alleen de "doos" zelf; wat erin zit, regelt AuthProvider.jsx.
export const AuthContext = createContext(null);
