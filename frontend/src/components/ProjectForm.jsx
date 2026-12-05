import { useState } from "react";

// Props:
//  project  = null bij "nieuw", of een bestaand project bij "wijzigen"
//  onSave   = functie van de ouder die de gegevens opslaat (POST of PUT)
//  onCancel = functie van de ouder die het formulier sluit
//  busy     = true tijdens het opslaan → knoppen uit
export default function ProjectForm({ project, onSave, onCancel, busy }) { // props die project(s)page gebruiken

    // hier definieren we de geheugen voor de form met useState
  const [titel, setTitel] = useState(project?.titel ?? "");
  const [beschrijving, setBeschrijving] = useState(project?.beschrijving ?? "");
  const [categorie, setCategorie] = useState(project?.categorie ?? "");
  const [gitHubUrl, setGitHubUrl] = useState(project?.gitHubUrl ?? "");
  const [datum, setDatum] = useState(project?.datum?.slice(0, 10) ?? "");
  const [fouten, setFouten] = useState({});

  // Controle in React, vóór we iets naar de API sturen
  function controleer() {
    const f = {};
    if (!titel.trim()) f.titel = "Titel is verplicht.";        // trim = spaties eraf
    else if (titel.length > 100) f.titel = "Titel mag maximaal 100 tekens zijn.";
    if (!beschrijving.trim()) f.beschrijving = "Beschrijving is verplicht.";
    if (!categorie.trim()) f.categorie = "Categorie is verplicht.";
    if (!/^https?:\/\/.+/.test(gitHubUrl)) f.gitHubUrl = "Vul een geldige link in (https://...).";
    if (!datum) f.datum = "Kies een datum.";
    return f;
  }

  async function verstuur(e) {
    e.preventDefault();                     // pagina niet herladen
    const f = controleer();
    setFouten(f);
    // Object.keys(f) = lijst met veldnamen die een fout hebben; is die niet leeg → stoppen
    if (Object.keys(f).length > 0) return;

    // Alles goed: geef de gegevens aan de ouder (die doet POST of PUT)
    await onSave({ titel: titel.trim(), beschrijving, categorie, gitHubUrl, datum });
  }

  return (
    // noValidate: de browser toont zijn eigen meldingen niet, wij tonen onze eigen (per veld)
    <form onSubmit={verstuur} noValidate>
      <h3>{project ? "Project wijzigen" : "Nieuw project"}</h3>

      <label htmlFor="titel">Titel</label>
      <input
        id="titel"
        value={titel}
        onChange={e => setTitel(e.target.value)}
        aria-invalid={!!fouten.titel}                       // !! maakt er true/false van
        aria-describedby={fouten.titel ? "titel-fout" : undefined}
      />
      {fouten.titel && <p id="titel-fout" role="alert">{fouten.titel}</p>}

      <label htmlFor="beschrijving">Beschrijving</label>
      <textarea
        id="beschrijving"
        value={beschrijving}
        onChange={e => setBeschrijving(e.target.value)}
        aria-invalid={!!fouten.beschrijving}
        aria-describedby={fouten.beschrijving ? "beschrijving-fout" : undefined}
      />
      {fouten.beschrijving && <p id="beschrijving-fout" role="alert">{fouten.beschrijving}</p>}

      <label htmlFor="categorie">Categorie</label>
      <input
        id="categorie"
        value={categorie}
        onChange={e => setCategorie(e.target.value)}
        aria-invalid={!!fouten.categorie}
        aria-describedby={fouten.categorie ? "categorie-fout" : undefined}
      />
      {fouten.categorie && <p id="categorie-fout" role="alert">{fouten.categorie}</p>}

      <label htmlFor="gitHubUrl">GitHub-link</label>
      <input
        id="gitHubUrl"
        type="url"
        value={gitHubUrl}
        onChange={e => setGitHubUrl(e.target.value)}
        aria-invalid={!!fouten.gitHubUrl}
        aria-describedby={fouten.gitHubUrl ? "gitHubUrl-fout" : undefined}
      />
      {fouten.gitHubUrl && <p id="gitHubUrl-fout" role="alert">{fouten.gitHubUrl}</p>}

      <label htmlFor="datum">Datum</label>
      <input
        id="datum"
        type="date"
        value={datum}
        onChange={e => setDatum(e.target.value)}
        aria-invalid={!!fouten.datum}
        aria-describedby={fouten.datum ? "datum-fout" : undefined}
      />
      {fouten.datum && <p id="datum-fout" role="alert">{fouten.datum}</p>}

      <button type="submit" disabled={busy}>{busy ? "Opslaan..." : "Opslaan"}</button>   {/*is busy true dus aan het opslaan dan kan je niet nog een keer klikken. */}
      {/* type="button": anders verstuurt deze knop OOK het formulier */}
      <button type="button" onClick={onCancel} disabled={busy}>Annuleren</button>
    </form>
  );
}