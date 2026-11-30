import { useEffect, useState } from "react";
import ProjectCard from "../components/ProjectCard";
import { getProjects } from "../api/projects";

export default function ProjectsPage() {
    // geheugen van de pagina
    const [projects, setProjects] = useState([]);   
    const [status, setStatus] = useState("loading");
    const [error, setError] = useState("")

    // na  de eerste render: projecten ophalen
    useEffect(() => {
        const controller = new AbortController(); // stopknop voor de verzoek

        async function load(){
            try{
                const data = await getProjects(controller.signal); 
                setProjects(data);
                setStatus(data.length ? "success" : "empty");
            } catch (err) {
                if(err.name === "AbortError") return;
                setError(err.message);
                setStatus("error");
            }
        }
        load(); // starten van ophalen 
        return () => controller.abort(); // opruimen pagina weg dan verzoek stoppen.
    }, []); // [] dit is voor alleen bij het openen

    if(status === "loading") return <p role="status">Projecten laden...</p>;
    if(status === "error") return <p role="alert">Ophalen mislukt: {error}</p>;
    if(status === "empty") return <p>Er zijn geen projecten.</p>

    // succes voor elke project een kaart.
    return(
        <section>
            <h2>Projecten</h2>
            <ul>
                {projects.map(project => (
                  <li key={project.id}> 
                    <ProjectCard project={project} />
                  </li>
                ))}
            </ul>
        </section>
    );

    
}
