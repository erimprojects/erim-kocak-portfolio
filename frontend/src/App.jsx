import {Link , Route, Routes, useNavigate} from "react-router";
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
  // user = wie er ingelogd is · checking = nog bezig met /me · logout = uitlogfunctie
  const { user, checking, logout } = useAuth();
  const navigate = useNavigate();   // om na het uitloggen door te sturen

  async function uitloggen() {
    await logout();      // POST /api/auth/logout → cookie ongeldig, user = null
    navigate("/");       // terug naar de homepagina
  } 
  return (
    <>
       <header>
      <h1>Erim Kocak</h1>
      {/* aria-label: schermlezers lezen "Hoofdmenu" voor */}
      <nav aria-label="Hoofdmenu">
        <Link to="/">Wie ben ik</Link>
        <Link to="/projects">Projecten</Link>
        <Link to="/blogposts">Blogposts</Link>
      </nav>

      {/* Aanmeldstatus: pas tonen als /me klaar is (anders flitst "Inloggen" even) */}
      {!checking && (
        user ? (
          // Ingelogd: e-mail + rol(len) + knop
          <p>
            Ingelogd als {user.email} ({user.roles.join(", ")}){" "}
            <button type="button" onClick={uitloggen}>Uitloggen</button>
          </p>
        ) : (
          // Niet ingelogd: links naar de formulieren
          <p>
            <Link to="/login">Inloggen</Link>
            <Link to="/register">Registreren</Link>
          </p>
        )
      )}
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

      <footer>© 2026 Erim Kocak · Gepubliceerd op Azure via GitHub Actions</footer>
    </>
  );
}
