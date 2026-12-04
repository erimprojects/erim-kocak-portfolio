import { useEffect, useState } from "react";
import BlogpostCard from "../components/BlogpostCard.jsx";
import BlogpostForm from "../components/BlogpostForm.jsx";
import { getBlogposts, createBlogpost, updateBlogpost, deleteBlogpost } from "../api/blogposts.js";
import { useAuth } from "../auth/useAuth.js";

export default function BlogpostsPage() {
  // ===== 1. HOOKS EN STATE =====
  const { canEdit } = useAuth();                      // true bij Editor/Admin

  const [blogposts, setBlogposts] = useState([]);
  const [status, setStatus] = useState("loading");    // loading | success | empty | error
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(undefined);  // undefined = dicht | null = nieuw | blogpost = wijzigen
  const [busy, setBusy] = useState(false);            // true tijdens opslaan/verwijderen
  const [melding, setMelding] = useState("");         // bv. "Blogpost opgeslagen."
  const [actieFout, setActieFout] = useState("");     // fout bij opslaan/verwijderen (400/401/403)
  const [versie, setVersie] = useState(0);            // ophogen = lijst opnieuw ophalen

  // Lijst ophalen bij openen en elke keer als versie verandert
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
  }, [versie]);

  // ===== 2. FUNCTIES =====

  // Opslaan: BlogpostForm roept dit aan via de prop onSave
  async function saveBlogpost(gegevens) {
    setBusy(true);
    setMelding("");
    setActieFout("");
    try {
      if (editing) await updateBlogpost(editing.id, gegevens);   // bestaand → PUT
      else await createBlogpost(gegevens);                       // nieuw (null) → POST
      setEditing(undefined);               // formulier dicht
      setVersie(v => v + 1);               // lijst opnieuw ophalen
      setMelding("Blogpost opgeslagen.");
    } catch (err) {
      setActieFout(err.message);
    } finally {
      setBusy(false);
    }
  }

  // Verwijderen: eerst bevestigen
  async function removeBlogpost(blogpost) {
    if (!window.confirm(`Weet je zeker dat je "${blogpost.titel}" wilt verwijderen?`)) return;
    setBusy(true);
    setMelding("");
    setActieFout("");
    try {
      await deleteBlogpost(blogpost.id);   // DELETE /api/blogposts/3
      setVersie(v => v + 1);
      setMelding("Blogpost verwijderd.");
    } catch (err) {
      setActieFout(err.message);
    } finally {
      setBusy(false);
    }
  }

  // ===== 3. RETURN =====
  if (status === "loading") return <p role="status">Blogposts laden...</p>;
  if (status === "error") return <p role="alert">Ophalen mislukt: {error}</p>;

  return (
    <section>
      <h2>Blogposts</h2>

      {/* Meldingen: status = rustig voorlezen, alert = meteen voorlezen */}
      {melding && <p role="status">{melding}</p>}
      {actieFout && <p role="alert">{actieFout}</p>}

      {/* Knop alleen voor Editor/Admin, en alleen als het formulier dicht is */}
      {canEdit && editing === undefined && (
        <button type="button" onClick={() => setEditing(null)}>Nieuwe blogpost</button>
      )}

      {/* Formulier open. key: ander id = nieuw formulier met juiste beginwaarden */}
      {canEdit && editing !== undefined && (
        <BlogpostForm
          key={editing?.id ?? "nieuw"}
          blogpost={editing}
          onSave={saveBlogpost}
          onCancel={() => setEditing(undefined)}
          busy={busy}
        />
      )}

      {/* Lege lijst: melding binnen de pagina, zodat de knop "Nieuwe blogpost" blijft staan */}
      {status === "empty" ? (
        <p>Er zijn nog geen blogposts.</p>
      ) : (
        <ul>
          {blogposts.map(blogpost => (
            <li key={blogpost.id}>
              <BlogpostCard blogpost={blogpost} />
              {canEdit && (
                <>
                  <button type="button" onClick={() => setEditing(blogpost)} disabled={busy}>
                    Wijzigen
                  </button>
                  <button type="button" onClick={() => removeBlogpost(blogpost)} disabled={busy}>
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
