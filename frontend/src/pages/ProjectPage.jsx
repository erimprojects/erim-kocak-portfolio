import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getProject } from "../api/projects.js";

export default function ProjectPage() {
  // Het id uit de URL: /projects/1 → projectId = "1"
  const { projectId } = useParams(); // useParam haalt de id/parameter uit de url.

  const [project, setProject] = useState(null);       // null = nog geen project
  const [status, setStatus] = useState("loading");    // loading | success | notfound | error
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setStatus("loading");                           // bij een nieuw id: opnieuw "laden" tonen
      try {
        const data = await getProject(projectId, controller.signal);  // GET /api/projects/1
        setProject(data);
        setStatus("success");
      } catch (err) {
        if (err.name === "AbortError") return;        // oud verzoek afgebroken: negeren
        if (err.status === 404) {                     // id bestaat niet
          setStatus("notfound");
          return;
        }
        setError(err.message);                        // andere fout (API uit, 500...)
        setStatus("error");
      }
    }

    load();
    return () => controller.abort();                  // id verandert of pagina weg → oud verzoek stoppen
  }, [projectId]);                                    // opnieuw uitvoeren als het id verandert

  if (status === "loading") return <p role="status">Project laden...</p>;
  if (status === "notfound") {
    return (
      <section>
        <p role="alert">Dit project bestaat niet.</p>
        <Link to="/projects">Terug naar projecten</Link>
      </section>
    );
  }
  if (status === "error") return <p role="alert">Ophalen mislukt: {error}</p>;

  // success: het project tonen
  return (
    <article>
      <h2>{project.titel}</h2>
      <p>{project.beschrijving}</p>
      <p>Categorie: {project.categorie}</p>
      <p>Datum: {new Date(project.datum).toLocaleDateString("nl-NL")}</p>
      {/* <a> en geen <Link>, want dit is een EXTERNE site (GitHub) */}
      <p>
        <a href={project.gitHubUrl} target="_blank" rel="noreferrer">
          Bekijk op GitHub
        </a>
      </p>
      <Link to="/projects">Terug naar projecten</Link>
    </article>
  );
}