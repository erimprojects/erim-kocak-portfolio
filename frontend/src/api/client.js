// Alle API-aanroepen lopen via apiRequest(): cookies, fouten en CSRF op één plek.

// Begrijpelijke tekst per statuscode
const meldingen = {
  400: "De invoer klopt niet.",
  401: "Je bent niet ingelogd. Log in om dit te doen.",
  403: "Je hebt geen rechten voor deze actie. Alleen een Editor of Admin mag dit.",
  404: "Niet gevonden.",
};

// Eigen fout met statuscode, zodat een pagina kan kiezen wat te tonen
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Leest de uitleg uit een foutantwoord (als er JSON is)
async function leesFoutdetails(response) {
  try {
    const data = await response.json();
    if (Array.isArray(data)) return data.join(" ");                          // Identity (registreren)
    if (data.errors) return Object.values(data.errors).flat().join(" ");    // validatie
  } catch {
    // geen JSON (bv. bij 401/403)
  }
  return null;
}

// CSRF-token ophalen. De API zet hierbij ook de antiforgery-cookie.
// Elke schrijfactie opnieuw, want na inloggen hoort er een nieuw token bij.
async function haalCsrfToken() {
  const response = await fetch("/api/security/csrf", { credentials: "include", cache: "no-store" });
  if (!response.ok) throw new ApiError(response.status, "Beveiligingstoken ophalen mislukt.");
  const data = await response.json();
  return data.token;
}

export async function apiRequest(path, { method = "GET", body, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  // POST/PUT/DELETE: token meesturen (naam = HeaderName in Program.cs)
  if (method !== "GET") headers["X-CSRF-TOKEN"] = await haalCsrfToken();

  const response = await fetch(`/api${path}`, {
    method,
    signal,
    credentials: "include", // inlog- en antiforgery-cookie meesturen
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const details = await leesFoutdetails(response);
    const tekst = details ?? meldingen[response.status] ?? "Er ging iets mis.";
    throw new ApiError(response.status, tekst);
  }

  if (response.status === 204) return null; // geen inhoud (PUT/DELETE/logout)

  const tekst = await response.text();
  return tekst ? JSON.parse(tekst) : null;   // leeg (bv. login) → null
}
