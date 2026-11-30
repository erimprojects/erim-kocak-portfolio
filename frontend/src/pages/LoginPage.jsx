import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../auth/useAuth.js";

export default function LoginPage() {
  const { login } = useAuth();          // de login-functie uit de AuthProvider
  const navigate = useNavigate();       // om na het inloggen door te sturen

  // Wat er in de velden staat (controlled inputs)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Schermstatus
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function verstuur(e) {
    e.preventDefault();                 // NIET de hele pagina herladen
    setError("");
    setBusy(true);                      // knop uit tijdens het wachten
    try {
      await login({ email, password }); // POST /api/auth/login → cookie → /auth/me
      navigate("/");                    // gelukt: naar de homepagina
    } catch (err) {
      // 401 van de API → bij een login betekent dat: verkeerde gegevens
      setError(err.status === 401 ? "E-mail of wachtwoord klopt niet." : err.message);
    } finally {
      setBusy(false);                   // altijd: knop weer aan
    }
  }

  return (
    <section>
      <h2>Inloggen</h2>

      {/* Foutmelding alleen tonen als er een fout is */}
      {error && <p role="alert">{error}</p>}

       <form onSubmit={verstuur}> {/*hier zie je {verstuur} zo komt de code boven pas aan toe daarom is de code die al eerst boven staat nog niet in uitvoering pas na submit knop op de return. */}
        <label htmlFor="email">E-mail</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={e => setEmail(e.target.value)}
        />

        <label htmlFor="password">Wachtwoord</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={e => setPassword(e.target.value)}
        />

        <button type="submit" disabled={busy}>
          {busy ? "Bezig..." : "Inloggen"}
        </button>
      </form>

      <p>
        Nog geen account? <Link to="/register">Registreer hier</Link>
      </p>
    </section>
  );
}