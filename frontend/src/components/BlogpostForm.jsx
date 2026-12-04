import { useState } from "react";

// Bouwblok om een blogpost in te vullen. Voor nieuw én wijzigen.
// Props:
// blogpost = null (nieuw) of een bestaande blogpost (wijzigen)
// onSave   = functie van de pagina, krijgt de ingevulde gegevens
// onCancel = functie van de pagina, sluit het formulier
// busy     = true tijdens opslaan → knoppen uit
export default function BlogpostForm({ blogpost, onSave, onCancel, busy }) {
  // Beginwaarden: bij wijzigen de oude waarde, bij nieuw een lege string.
  // ?. = stop als blogpost null is · ?? "" = gebruik "" als er niks is
  const [titel, setTitel] = useState(blogpost?.titel ?? "");
  const [inhoud, setInhoud] = useState(blogpost?.inhoud ?? "");
  // De API geeft "2026-12-04T00:00:00". Een datumveld wil alleen "2026-12-04" → eerste 10 tekens
  const [publicatiedatum, setPublicatiedatum] = useState(blogpost?.publicatiedatum?.slice(0, 10) ?? "");
  const [fouten, setFouten] = useState({}); // bv. { titel: "Titel is verplicht." }

  // Controle vóór het versturen (zelfde regels als BlogpostRequest in de API)
  function controleer() {
    const errors = {};
    if (!titel.trim()) errors.titel = "Titel is verplicht.";
    else if (titel.trim().length > 100) errors.titel = "Titel mag maximaal 100 tekens zijn.";
    if (!inhoud.trim()) errors.inhoud = "Inhoud is verplicht.";
    if (!publicatiedatum) errors.publicatiedatum = "Kies een publicatiedatum.";
    return errors;
  }

  async function verstuur(e) {
    e.preventDefault();                           // browser niet laten herladen
    const errors = controleer();
    setFouten(errors);
    if (Object.keys(errors).length > 0) return;   // fouten? dan niet versturen

    // Gegevens omhoog naar de pagina; die doet de API-call
    await onSave({ titel: titel.trim(), inhoud: inhoud.trim(), publicatiedatum });
  }

  return (
    // noValidate = wij doen zelf de controle, niet de browser
    <form onSubmit={verstuur} noValidate>
      <h3>{blogpost ? "Blogpost wijzigen" : "Nieuwe blogpost"}</h3>

      <div>
        <label htmlFor="titel">Titel</label>
        <input
          id="titel"
          value={titel}
          onChange={e => setTitel(e.target.value)}
          aria-invalid={!!fouten.titel}
          aria-describedby={fouten.titel ? "titel-fout" : undefined}
        />
        {fouten.titel && <p id="titel-fout" role="alert">{fouten.titel}</p>}
      </div>

      <div>
        <label htmlFor="inhoud">Inhoud</label>
        {/* textarea = invoerveld met meerdere regels */}
        <textarea
          id="inhoud"
          rows={8}
          value={inhoud}
          onChange={e => setInhoud(e.target.value)}
          aria-invalid={!!fouten.inhoud}
          aria-describedby={fouten.inhoud ? "inhoud-fout" : undefined}
        />
        {fouten.inhoud && <p id="inhoud-fout" role="alert">{fouten.inhoud}</p>}
      </div>

      <div>
        <label htmlFor="publicatiedatum">Publicatiedatum</label>
        <input
          id="publicatiedatum"
          type="date"
          value={publicatiedatum}
          onChange={e => setPublicatiedatum(e.target.value)}
          aria-invalid={!!fouten.publicatiedatum}
          aria-describedby={fouten.publicatiedatum ? "datum-fout" : undefined}
        />
        {fouten.publicatiedatum && <p id="datum-fout" role="alert">{fouten.publicatiedatum}</p>}
      </div>

      <button type="submit" disabled={busy}>{busy ? "Opslaan..." : "Opslaan"}</button>
      {/* type="button" = deze knop verstuurt het formulier NIET */}
      <button type="button" onClick={onCancel} disabled={busy}>Annuleren</button>
    </form>
  );
}
