import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getBlogpost } from "../api/blogposts.js";

export default function BlogpostPage() {
  // /blogposts/1 → blogpostId = "1"  (naam moet gelijk zijn aan :blogpostId in App.jsx)
  const { blogpostId } = useParams();

  const [blogpost, setBlogpost] = useState(null);
  const [status, setStatus] = useState("loading");   // loading | success | notfound | error
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setStatus("loading");
      try {
        const data = await getBlogpost(blogpostId, controller.signal);   // GET /api/blogposts/1 / controller.signal voor het stoppen tijdens proces.
        setBlogpost(data);
        setStatus("success");
      } catch (err) {
        if (err.name === "AbortError") return;
        if (err.status === 404) {
          setStatus("notfound");
          return;
        }
        setError(err.message);
        setStatus("error");
      }
    }

    load();
    return () => controller.abort();
  }, [blogpostId]);   // opnieuw als het id verandert

  if (status === "loading") return <p role="status">Blogpost laden...</p>;
  if (status === "notfound") {
    return (
      <section>
        <p role="alert">Deze blogpost bestaat niet.</p>
        <Link to="/blogposts">Terug naar blogposts</Link>
      </section>
    );
  }
  if (status === "error") return <p role="alert">Ophalen mislukt: {error}</p>;

  return (
    <article>
      <h2>{blogpost.titel}</h2>
      <p>Gepubliceerd: {new Date(blogpost.publicatiedatum).toLocaleDateString("nl-NL")}</p>
      <p>{blogpost.inhoud}</p>
      <Link to="/blogposts">Terug naar blogposts</Link>
    </article>
  );
}