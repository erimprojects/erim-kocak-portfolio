import { Link } from "react-router";

export default function BlogpostCard({blogpost}){
    const samenvatting = blogpost.inhoud.length > 100 ? blogpost.inhoud.slice(0, 100) + "..." : blogpost.inhoud;
    // dit heb ik gedaan voor als de inhoud te lang is word die door slice van 0 naar 100 gekort.

    return(
        <article className="kaart">
            <h3>{blogpost.titel}</h3>
            <p>{new Date(blogpost.publicatiedatum).toLocaleDateString("nl-NL")}</p>
            <p>{samenvatting}</p>
            <Link to={`/blogposts/${blogpost.id}`}>Lees verder</Link>
        </article>
    );
}