import { Link } from "react-router";

// { project} = de prop die de ouder meegeeft {destructuring}
export default function ProjectCard({ project }) {
    return(
        <article className="kaart">
            <h3>{project.titel}</h3>
            <p>{project.categorie}</p>
            <Link to={`/projects/${project.id}`}>Bekijk project</Link>
        </article>
    );
}