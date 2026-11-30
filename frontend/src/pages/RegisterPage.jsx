import { useState } from "react";
// Link = link naar een andere pagina in onze app; useNavigate = in code naar een andere pagina gaan
import { Link, useNavigate } from "react-router";
// useAuth = lezen uit de AuthProvider (hier: de functies register en login)
import { useAuth } from "../auth/useAuth.js";

export default function RegisterPage() {
  // ===== 1. HOOKS EN STATE =====

  // register en login komen uit de AuthProvider (die roepen auth.js → client.js → de API aan)
  const { register, login } = useAuth();
  // navigate("/") stuurt de gebruiker na het registreren naar de homepagina
  const navigate = useNavigate();

  // Controlled inputs: wat de gebruiker typt, bewaren we in state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Schermstatus: foutmelding en "bezig" (knop uit tijdens het wachten)
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // ===== 2. FUNCTIES (klaargezet, pas uitgevoerd bij versturen) =====

  // Draait pas als het formulier verstuurd wordt (onSubmit)
  async function verstuur(e) {
    e.preventDefault(); // voorkomt dat de browser de hele pagina herlaadt (dan ben je je state kwijt)
    setError("");       // oude foutmelding weghalen
    setBusy(true);      // knop uit, zodat je niet 5 keer kunt klikken

    try {
      // POST /api/auth/register → de API maakt het account en geeft het ALTIJD de rol Gast
      await register({ email, password });
      // Daarna meteen inloggen met dezelfde gegevens → API zet de cookie → AuthProvider haalt /auth/me op
      await login({ email, password });
      // Gelukt: naar de homepagina
      navigate("/");
    } catch (err) {
      // Mislukt (meestal 400): client.js heeft de reden van de API al in err.message gezet,
      // bv. "Passwords must have at least one uppercase" of "Username ... is already taken."
      setError(err.message);
    } finally {
      // finally draait ALTIJD (gelukt of mislukt): knop weer aan
      setBusy(false);
    }
  }

  // ===== 3. RETURN: wat er op het scherm komt =====
  return (
    <section>
      <h2>Registreren</h2>
      <p>Een nieuw account krijgt de rol Gast: je kunt alles bekijken, maar niets aanpassen.</p>

      {/* Alleen tonen als error niet leeg is. role="alert" → schermlezer leest het meteen voor */}
      {error && <p role="alert">{error}</p>}

      {/* onSubmit={verstuur}: zonder () → we geven de functie door, React voert hem uit bij versturen */}
      <form onSubmit={verstuur}>
        {/* htmlFor hoort bij id: klikken op het label zet de cursor in het veld (toegankelijkheid) */}
        <label htmlFor="reg-email">E-mail</label>
        <input
          id="reg-email"              // uniek id (moet gelijk zijn aan htmlFor)
          type="email"               // browser checkt of er een geldig e-mailadres staat
          autoComplete="email"       // browser/wachtwoordbeheerder vult het juiste veld in
          required                   // mag niet leeg zijn
          value={email}              // het veld toont altijd wat er in state staat
          onChange={e => setEmail(e.target.value)} // bij elke letter: state bijwerken
        />

        <label htmlFor="reg-password">Wachtwoord</label>
        <input
          id="reg-password"
          type="password"            // tekens worden verborgen
          autoComplete="new-password" // vertelt de browser: dit is een NIEUW wachtwoord
          required
          aria-describedby="password-uitleg" // koppelt de uitleg hieronder aan dit veld (schermlezer)
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <small id="password-uitleg">
          Minimaal 6 tekens, met een hoofdletter, kleine letter, cijfer en teken.
        </small>

        {/* disabled={busy}: knop uit tijdens het wachten; tekst wisselt met een korte if (?:) */}
        <button type="submit" disabled={busy}>
          {busy ? "Bezig..." : "Account maken"}
        </button>
      </form>

      <p>
        Al een account? <Link to="/login">Log hier in</Link>
      </p>
    </section>
  );
}
