import { useEffect, useState } from "react";
import ProjectCard from "../components/ProjectCard.jsx";
import ProjectForm from "../components/ProjectForm.jsx";
import { getProjects, createProject, updateProject, deleteProject } from "../api/projects.js";
import { useAuth } from "../auth/useAuth.js";

export default function ProjectsPage() {
  // ===== 1. HOOKS EN STATE =====
  // hooks zijn react functie die beginnen met use zoals useState of useEffect. 
  // state is de geheugen van een component.

  // canEdit = true bij Editor of Admin (uit de AuthProvider)
  const { canEdit } = useAuth();

  // Lijst en laadstatus
  const [projects, setProjects] = useState([]); // projects is de huidige waarde en setprojects is het om te veranderen.
  const [status, setStatus] = useState("loading");    // loading | success | empty | error
  const [error, setError] = useState("");

  // Beheer
  const [editing, setEditing] = useState(undefined);  // undefined = dicht | null = nieuw | project = wijzigen
  const [busy, setBusy] = useState(false);            // true tijdens opslaan/verwijderen
  const [melding, setMelding] = useState("");         // bv. "Project opgeslagen."
  const [actieFout, setActieFout] = useState("");     // fout bij opslaan/verwijderen (400/401/403)
  const [versie, setVersie] = useState(0);            // ophogen = lijst opnieuw ophalen

  // Lijst ophalen: bij openen EN elke keer als versie verandert
  useEffect(() => { // useeffect gebruiken we dat de code draait nadat de pagina is getekend, dit gebruiken je dingen buiten react zoals, data ophalen van een api.
    const controller = new AbortController();
    async function load() {
      try {
        const data = await getProjects(controller.signal);   // GET /api/projects
        setProjects(data);
        setStatus(data.length ? "success" : "empty");
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message);
        setStatus("error");
      }
    }
    load();
    return () => controller.abort();
  }, [versie]);

  // ===== 2. FUNCTIES =====

  // Opslaan: ProjectForm roept deze functie aan via de prop onSave
  async function saveProject(gegevens) {
    setBusy(true);
    setMelding("");
    setActieFout("");
    try {
      if (editing) await updateProject(editing.id, gegevens);   // bestaand project → PUT
      else await createProject(gegevens);                       // nieuw (null) → POST
      setEditing(undefined);               // formulier dicht
      setVersie(v => v + 1);               // lijst opnieuw ophalen (effect draait opnieuw)
      setMelding("Project opgeslagen.");
    } catch (err) {
      setActieFout(err.message);           // bv. 403 "Je hebt geen rechten..." of 400 van de API
    } finally {
      setBusy(false);
    }
  }

  // Verwijderen: eerst bevestigen
  async function removeProject(project) {
    // window.confirm = venster met OK/Annuleren → true/false; bij Annuleren stoppen we
    if (!window.confirm(`Weet je zeker dat je "${project.titel}" wilt verwijderen?`)) return;
    setBusy(true);
    setMelding("");
    setActieFout("");
    try {
      await deleteProject(project.id);     // DELETE /api/projects/3
      setVersie(v => v + 1);
      setMelding("Project verwijderd.");
    } catch (err) {
      setActieFout(err.message);
    } finally {
      setBusy(false);
    }
  }

  // ===== 3. RETURN =====

  if (status === "loading") return <p role="status">Projecten laden...</p>;
  if (status === "error") return <p role="alert">Ophalen mislukt: {error}</p>;

  return (
    <section>
      <h2>Projecten</h2>

      {/* Meldingen: status = rustig voorlezen, alert = meteen voorlezen */}
      {melding && <p role="status">{melding}</p>}
      {actieFout && <p role="alert">{actieFout}</p>}

      {/* Knop alleen voor Editor/Admin, en alleen als het formulier dicht is */}
      {canEdit && editing === undefined && (
        <button type="button" onClick={() => setEditing(null)}>Nieuw project</button>
      )}

      {/* Formulier open (null = nieuw, project = wijzigen).
          key: bij een ander project maakt React een nieuw formulier met de juiste beginwaarden */}
      {canEdit && editing !== undefined && (
        <ProjectForm
          key={editing?.id ?? "nieuw"}
          project={editing}
          onSave={saveProject}
          onCancel={() => setEditing(undefined)}
          busy={busy}
        />
      )}

      {/* Lege lijst: melding BINNEN de pagina, zodat een Editor toch "Nieuw project" kan gebruiken */}
      {status === "empty" ? (
        <p>Er zijn nog geen projecten.</p>
      ) : (
        <ul>
          {projects.map(project => (
            <li key={project.id}>
              <ProjectCard project={project} />
              {/* Beheerknoppen alleen voor Editor/Admin */}
              {canEdit && (
                <>
                  <button type="button" onClick={() => setEditing(project)} disabled={busy}>
                    Wijzigen
                  </button>
                  <button type="button" onClick={() => removeProject(project)} disabled={busy}>
                    Verwijderen
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}