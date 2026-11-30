import {Link , Route, Routes} from "react-router";
import WhoAmIPage from "./pages/WhoAmIPage";
import ProjectPage from "./pages/ProjectPage";
import ProjectsPage from "./pages/ProjectsPage";
import BlogpostPage from "./pages/BlogpostPage";
import BlogpostsPage from "./pages/BlogpostsPage";
import NotFoundPage from "./pages/NotFoundPage";
import LoginPage from "./pages/LoginPage";       // inlogformulier
import RegisterPage from "./pages/RegisterPage"; // registratieformulier
import { useAuth } from "./auth/useAuth.js"; // lezen wie er ingelogd is

// een component is een functie die jsx teruggeeft (html actige code)
//export default maakt dit component bruikbaar in andere bestanden 
export default function App(){
  const { user } = useAuth(); // TIJDELIJK
  return (
    <>
    <header>
    <h1>Erim Kocak</h1>
    <nav>
      <Link to="/">Wie ben ik </Link> |{" "}
      <Link to="/projects">Projecten</Link> |{" "}
      <Link to="/blogposts">Blogposts</Link>
    </nav>
    {/* TIJDELIJK: wie is er ingelogd? */}
    <p>{user ? `Ingelogd als ${user.email}` : "Niet ingelogd"}</p>
    </header>

    <main>
      <Routes>
        <Route path="/" element={<WhoAmIPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:projectId" element={<ProjectPage />} />
        <Route path="/blogposts" element={<BlogpostsPage />} />
        <Route path="/blogposts/:blogpostId" element={<BlogpostPage />} />      
        {/* Inloggen en registreren: formulieren die via useAuth() met de API praten */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        {/* * moet ALTIJD als laatste: React Router zoekt van boven naar beneden */}
        <Route path="*" element={<NotFoundPage />} /> 
      </Routes>
    </main>

      <footer>© 2026 Erim Kocak</footer>
    </>
  );
}
