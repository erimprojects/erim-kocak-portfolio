import { useEffect, useState } from "react";
import BlogpostCard from "../components/BlogpostCard.jsx";
import { getBlogposts } from "../api/blogposts.js";

export default function BlogpostsPage() {
  const [blogposts, setBlogposts] = useState([]);
  const [status, setStatus] = useState("loading");   // loading | success | empty | error
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const data = await getBlogposts(controller.signal);   // GET /api/blogposts
        setBlogposts(data);
        setStatus(data.length ? "success" : "empty");
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message);
        setStatus("error");
      }
    }

    load();
    return () => controller.abort();
  }, []);   // alleen bij het openen

  if (status === "loading") return <p role="status">Blogposts laden...</p>;
  if (status === "error") return <p role="alert">Ophalen mislukt: {error}</p>;
  if (status === "empty") return <p>Er zijn nog geen blogposts.</p>;

  return (
    <section>
      <h2>Blogposts</h2>
      <ul>
        {blogposts.map(blogpost => (
          <li key={blogpost.id}>
            <BlogpostCard blogpost={blogpost} />
          </li>
        ))}
      </ul>
    </section>
  );
}