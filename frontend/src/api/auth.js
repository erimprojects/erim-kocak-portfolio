import { apiRequest } from "./client.js";
// account aanmaken, krijgt default rol gast. bij data word email en password.
export const register = data => apiRequest("/auth/register", {method: "POST", body: data});

// inloggen en de api zet de cookie 
export const login = data => apiRequest("/auth/login", {method: "POST", body: data});

// uitloggen en de api maakt de cookie ongeldig
export const logout = () => apiRequest("/auth/logout", {method: "POST"});

// kijken wie ingelogd is, email en rol of statuscode 401
export const getMe = () => apiRequest("/auth/me");
// je ziet bij logout en getMe () en geen data omdat hier geen data word meegeven, zelfde geld voor body: data ook niet.