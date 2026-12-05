# Erim Kocak – Portfolio (API + React)

Full-stack portfolio: een **ASP.NET Core Web API** met SQL Server en Identity, en een **React-frontend** (Vite) in dezelfde repository.
Bezoekers bekijken projecten en blogposts. Een **Editor** of **Admin** kan ze vanuit React toevoegen, wijzigen en verwijderen.

**Student:** Erim Kocak · klas 3 · studentnummer 25097385

## Technische gegevens

| Onderdeel | Keuze |
|---|---|
| Backend | .NET 10, ASP.NET Core Web API met controllers |
| Database | SQL Server 2022 (Docker) met Entity Framework Core en migraties |
| Authenticatie | ASP.NET Core Identity met authenticatiecookie |
| Autorisatie | rollen `Gast`, `Editor`, `Admin` en policy `KanSchrijven` (Editor of Admin) |
| API-documentatie | Swagger UI (Swashbuckle) |
| Backend-tests | xUnit + WebApplicationFactory, SQLite in-memory |
| Frontend | React 19 met Vite (JavaScript) |
| Routing | React Router |
| Koppeling lokaal | Vite-proxy: `/api` → `http://localhost:5048` |
| Codecontrole frontend | ESLint (`npm run lint`) |

## Hoe werken frontend, API en database samen?

```
 Browser                      Vite dev-server (:5173)        ASP.NET Core API (:5048)          SQL Server (Docker, :1433)
 ───────                      ───────────────────────        ────────────────────────          ──────────────────────────
 React-component ──fetch /api/...──▶  proxy stuurt door ──▶  Authentication (leest cookie)
 (via src/api/*.js,                                          Authorization  (controleert rol)
  credentials: "include")                                    Controller → Service → DbContext ──▶ Projects, Blogposts,
                  ◀──────────────── JSON + statuscode ◀──────────────────────────────────────◀── AspNet*-tabellen
```

- **React** toont de schermen en roept de API aan. React praat **nooit direct** met de database.
- **De API** controleert wie je bent en wat je mag, valideert de invoer en leest of schrijft via EF Core.
- **De database** bewaart projecten, blogposts, gebruikers (wachtwoord alleen gehasht) en rollen.
- **De cookie** wordt door de API gezet bij het inloggen en door de browser automatisch meegestuurd. React leest of bewaart zelf geen wachtwoorden of tokens.

## Codestructuur

```
erim-kocak-portfolio/
├── portfolio-backend.slnx           Solution (API + testproject)
├── portfolio-backend/               De API
│   ├── Auth/                        Rolnamen (Roles) en policynamen (Policies)
│   ├── Controllers/                 Projects, Blogposts, Auth (register, login, me, logout)
│   ├── Services/                    Logica + mapping entity ↔ DTO
│   ├── Data/                        PortfolioDb (IdentityDbContext), DbSeeder, migraties
│   ├── Models/                      Entities: Project, Blogpost, User
│   ├── Dtos/                        Request- en response-DTO's (met validatie)
│   └── Program.cs                   DI, Identity, policies en middleware
├── Portfolio.Tests/                 xUnit-integratietests
└── frontend/                        React-app (Vite)
    ├── index.html                   De ene HTML-pagina; React tekent in <div id="root">
    ├── vite.config.js               Vite-instellingen + proxy naar de API
    └── src/
        ├── main.jsx                 Startpunt: StrictMode, BrowserRouter, AuthProvider, App
        ├── App.jsx                  Header/navigatie, aanmeldstatus en alle routes
        ├── index.css                Opmaak (incl. zichtbare focus voor toetsenbord)
        ├── api/                     ALLE API-aanroepen, gescheiden van de componenten
        │   ├── client.js            apiRequest(): fetch, cookie meesturen, fouten → ApiError
        │   ├── projects.js          get/create/update/deleteProject
        │   ├── blogposts.js         get/create/update/deleteBlogpost
        │   └── auth.js              register, login, logout, getMe
        ├── auth/                    Aanmeldstatus voor de hele app (Context)
        │   ├── AuthContext.js       het gedeelde "kanaal" (createContext)
        │   ├── AuthProvider.jsx     user, checking, canEdit, login/register/logout
        │   └── useAuth.js           hook om de aanmeldstatus te lezen
        ├── components/              Bouwblokken: ProjectCard, BlogpostCard, ProjectForm, BlogpostForm
        └── pages/                   Pagina's per route (lijst, detail, login, register, 404)
```

---

## 1. Benodigdheden

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Node.js](https://nodejs.org/) (LTS) – nodig voor npm en Vite
- De EF Core-tool:

```bash
dotnet tool install --global dotnet-ef --version 10.0.0
```

Repository ophalen:

```bash
git clone <repo-url>
cd erim-kocak-portfolio
```

## 2. Gebruikte packages

### Backend (NuGet)
Staan al in de `.csproj`-bestanden. `dotnet restore` haalt ze op. Ter info:

**API** (map `portfolio-backend`):
```bash
dotnet add package Microsoft.EntityFrameworkCore.SqlServer --version 10.0.0
dotnet add package Microsoft.EntityFrameworkCore.Design --version 10.0.0
dotnet add package Microsoft.AspNetCore.Identity.EntityFrameworkCore --version 10.0.0
dotnet add package Swashbuckle.AspNetCore
```

**Testproject** (map `Portfolio.Tests`):
```bash
dotnet add package Microsoft.AspNetCore.Mvc.Testing --version 10.0.0
dotnet add package Microsoft.EntityFrameworkCore.Sqlite --version 10.0.0
```

### Frontend (npm)
Staan al in `frontend/package.json`. `npm install` haalt ze op. Ter info, zo is de app gemaakt:

```bash
npm create vite@latest frontend     # template: React + JavaScript
cd frontend
npm install                         # react, react-dom, vite, eslint
npm install react-router            # routes: lijst- en detailpagina's met eigen URL
```

| Package | Waarvoor |
|---|---|
| `react`, `react-dom` | componenten maken en in de browser tekenen |
| `react-router` | routes (`/projects/3`), `Link`, `useParams`, `useNavigate` |
| `vite` | ontwikkelserver (met proxy) en `npm run build` |
| `eslint` + plugins | code controleren, o.a. regels voor hooks |

## 3. Database starten (SQL Server in Docker)

Gebruik **enkele aanhalingstekens**, zodat een `!` geen problemen geeft in zsh.

```bash
docker run --platform linux/amd64 \
  --name sqlserver \
  -e 'ACCEPT_EULA=Y' \
  -e 'MSSQL_SA_PASSWORD=<JouwSqlWachtwoord>' \
  -p 1433:1433 \
  -v sqlserver_data:/var/opt/mssql \
  -d mcr.microsoft.com/mssql/server:2022-latest
```

- `--platform linux/amd64` is nodig op een Mac met Apple-chip.
- `-v sqlserver_data:...` bewaart de data in een volume.

Later opnieuw starten: `docker start sqlserver` · controleren: `docker ps`

## 4. Geheimen instellen (user secrets)

Wachtwoorden en de connectionstring staan **niet in de repository** en **niet in de frontend**, maar in .NET user secrets (alleen op je eigen computer). In de map `portfolio-backend`:

```bash
cd portfolio-backend
dotnet user-secrets set "ConnectionStrings:Portfolio" 'Server=localhost,1433;Database=Portfolio;User Id=sa;Password=<JouwSqlWachtwoord>;TrustServerCertificate=True'
dotnet user-secrets set "Seed:EditorEmail" "editor@portfolio.local"
dotnet user-secrets set "Seed:EditorPassword" '<EditorWachtwoord>'
dotnet user-secrets set "Seed:AdminEmail" "admin@portfolio.local"
dotnet user-secrets set "Seed:AdminPassword" '<AdminWachtwoord>'
dotnet user-secrets list
```

Identity-wachtwoorden: minimaal 6 tekens, met hoofdletter, kleine letter, cijfer en speciaal teken.

## 5. Migraties toepassen

```bash
cd portfolio-backend
export ASPNETCORE_ENVIRONMENT=Development
dotnet ef database update
```

Dit maakt de database `Portfolio` met `Projects`, `Blogposts` en de Identity-tabellen (`AspNetUsers`, `AspNetRoles`, `AspNetUserRoles`, …).

## 6. Alles starten (lokaal)

Er draaien **drie onderdelen tegelijk**. Start ze in deze volgorde, de API en de frontend elk in een **eigen terminal**:

| # | Onderdeel | Commando | Adres |
|---|---|---|---|
| 1 | Database | `docker start sqlserver` | localhost:1433 |
| 2 | API | `cd portfolio-backend` → `dotnet run` | http://localhost:5048 (Swagger: `/swagger`) |
| 3 | Frontend | `cd frontend` → `npm install` (eerste keer) → `npm run dev` | **http://localhost:5173** |

Open daarna **http://localhost:5173**.

> Staat de API uit, dan meldt Vite `http proxy error ... ECONNREFUSED` en toont React *"Ophalen mislukt"*.

## 7. Lokale koppeling: de Vite-proxy

`frontend/vite.config.js`:

```js
server: {
  proxy: {
    "/api": { target: "http://localhost:5048", changeOrigin: true },
  },
},
```

- React roept altijd een **relatief pad** aan, bv. `fetch("/api/projects")`. Er staat **geen API-adres** in de componenten.
- Vite stuurt elk verzoek dat met `/api` begint door naar de API.
- Voor de browser komt alles van **dezelfde origin** (`localhost:5173`). Daardoor is er **geen CORS-instelling** nodig en wordt de **cookie** gewoon meegestuurd.
- De proxy bestaat **alleen tijdens `npm run dev`**. Bij deployment moet dit anders geregeld worden (zie §13).

## 8. Gebruikers, rollen en testaccounts

| Rol | Rechten | Hoe krijg je hem? |
|---|---|---|
| **Gast** | alleen lezen | automatisch bij registreren (via React `/register` of `POST /api/auth/register`) |
| **Editor** | lezen + toevoegen, wijzigen, verwijderen | alleen lokaal via de seeder |
| **Admin** | lezen + toevoegen, wijzigen, verwijderen | alleen lokaal via de seeder |

- Publieke registratie geeft **nooit** Editor of Admin.
- `Data/DbSeeder.cs` draait bij `dotnet run` in **Development**: maakt de drie rollen en de Editor- en Admin-gebruiker uit de user secrets (`Seed:*`). Bestaat iets al, dan wordt het overgeslagen. Een **gewijzigd** seed-wachtwoord wordt dus niet toegepast op een bestaande gebruiker.
- **Testrollen lokaal:** log in React in met de e-mail/wachtwoord uit `dotnet user-secrets list` (Editor of Admin), of registreer een nieuw account voor Gast.
- Rollen zitten in de cookie: na een rolwijziging **opnieuw inloggen**.

## 9. API-endpoints

| Methode | Route | Toegang | Resultaten |
|---|---|---|---|
| POST | /api/auth/register | iedereen | 200 · 400 (zwak wachtwoord, bestaat al) |
| POST | /api/auth/login | iedereen | 200 + cookie · 401 (verkeerde gegevens) |
| GET | /api/auth/me | ingelogd | 200 `{ email, roles }` · 401 |
| POST | /api/auth/logout | iedereen | 204 (cookie ongeldig) |
| GET | /api/projects · /api/projects/{id} | iedereen | 200 · 404 |
| POST | /api/projects | Editor, Admin | 201 · 400 · 401 · 403 |
| PUT | /api/projects/{id} | Editor, Admin | 204 · 400 · 401 · 403 · 404 |
| DELETE | /api/projects/{id} | Editor, Admin | 204 · 401 · 403 · 404 |
| GET | /api/blogposts · /api/blogposts/{id} | iedereen | 200 · 404 |
| POST | /api/blogposts | Editor, Admin | 201 · 400 · 401 · 403 |
| PUT | /api/blogposts/{id} | Editor, Admin | 204 · 400 · 401 · 403 · 404 |
| DELETE | /api/blogposts/{id} | Editor, Admin | 204 · 401 · 403 · 404 |

**401** = niet ingelogd · **403** = ingelogd, maar geen Editor of Admin. De API dwingt dit zelf af met `[Authorize(Policy = Policies.KanSchrijven)]`. `me` en `logout` zijn voor de frontend toegevoegd: `me` om na verversen de aanmeldstatus op te halen, `logout` om de cookie ongeldig te maken.

## 10. Frontend: werking

### Routes (`App.jsx`)

| URL | Pagina | Wat |
|---|---|---|
| `/` | WhoAmIPage | over mij |
| `/projects` | ProjectsPage | lijst + (Editor/Admin) toevoegen, wijzigen, verwijderen |
| `/projects/:projectId` | ProjectPage | detail van één project |
| `/blogposts` | BlogpostsPage | lijst + beheer |
| `/blogposts/:blogpostId` | BlogpostPage | detail van één blogpost |
| `/login` · `/register` | LoginPage · RegisterPage | inloggen · account maken (rol Gast) |
| `*` | NotFoundPage | onbekende route (staat als laatste) |

### Data lezen en schermstatussen
- Elke pagina haalt data op in `useEffect` via een functie uit `src/api/`.
- Statussen: **laden** (`role="status"`), **lege lijst**, **fout** (`role="alert"`) en **onbekend id** (404 → *niet gevonden*).
- **AbortController**: bij snel wisselen van detail (andere `:projectId`) wordt het oude verzoek afgebroken (`controller.abort()` in de cleanup). Zo verschijnt altijd het **juiste** item.

### CRUD vanuit React
- `ProjectForm` / `BlogpostForm` zijn **één formulier voor nieuw én wijzigen** (`project = null` → nieuw).
- Het formulier controleert de invoer **vóór** het versturen (verplichte velden, max. lengte, geldige URL). De **API valideert altijd opnieuw** (`[Required]`, `[StringLength]` → 400).
- Opslaan: nieuw → `POST` (201), bestaand → `PUT` (204). Verwijderen vraagt eerst **bevestiging** (`window.confirm`) → `DELETE` (204).
- Na elke actie wordt de lijst opnieuw opgehaald (`versie` in de dependency-array) en verschijnt een melding. Na verversen staat alles nog in de database.

### Aanmelden en rollen
- `AuthProvider` staat om de hele app heen (`main.jsx`) en deelt `user`, `checking`, `canEdit`, `login`, `register`, `logout`.
- **Na verversen** roept de AuthProvider `GET /api/auth/me` aan. Is de cookie geldig, dan is de gebruiker meteen weer bekend.
- `canEdit` = rol **Editor of Admin** → alleen dan zijn de knoppen *Nieuw*, *Wijzigen* en *Verwijderen* zichtbaar. Dit is alleen **gemak** voor de gebruiker: de **echte controle** gebeurt in de API.

### 401/403 uitleggen
`src/api/client.js` zet elke foutstatus om in een `ApiError` met een begrijpelijke tekst:

| Status | Melding in de UI |
|---|---|
| 400 | de validatiefouten van de API, of *"De invoer klopt niet."* |
| 401 | *"Je bent niet ingelogd. Log in om dit te doen."* (bij inloggen: *"E-mail of wachtwoord klopt niet."*) |
| 403 | *"Je hebt geen rechten voor deze actie. Alleen een Editor of Admin mag dit."* |
| 404 | *"Niet gevonden."* |

## 11. Schema: van component naar database

### GET – projectenlijst (publiek)
```
ProjectsPage (useEffect)
  → getProjects(signal)              src/api/projects.js
  → apiRequest("/projects")          src/api/client.js   fetch GET /api/projects, credentials: "include"
  → Vite-proxy                       /api → localhost:5048
  → ProjectsController.GetAll        geen [Authorize] → iedereen mag
  → ProjectService.GetAllAsync       EF Core: SELECT … FROM Projects
  ← 200 + JSON → setProjects(data) → ProjectCard per project
```

### Schrijfactie – nieuw project (Editor/Admin)
```
ProjectForm (verstuur → controleer) → onSave(gegevens)
  → ProjectsPage.saveProject → createProject(gegevens)     src/api/projects.js
  → apiRequest POST /api/projects + JSON + cookie          src/api/client.js
  → Vite-proxy → API
  → UseAuthentication()      ① Identity HERKENT de gebruiker uit de cookie
  → UseAuthorization()       ② ROL wordt gecontroleerd: [Authorize(Policy = KanSchrijven)]
                                 geen cookie → 401 · rol Gast → 403
  → [ApiController]-validatie (ProjectRequest) → 400 bij foute invoer
  → ProjectsController.Create → ProjectService.CreateAsync → INSERT INTO Projects
  ← 201 Created → versie+1 → lijst opnieuw ophalen + melding "Project opgeslagen."
```

## 12. Veiligheid

- **Geen wachtwoorden, sleutels of tokens** in de frontendcode, in de repository of in `localStorage`/`sessionStorage`.
- Wachtwoorden staan alleen **gehasht** in `AspNetUsers`. Seed- en databasewachtwoorden staan in **user secrets**.
- De Identity-cookie is **HttpOnly**: JavaScript kan hem niet lezen. React stuurt hem alleen mee met `credentials: "include"`.
- Rollen worden **op de server** gecontroleerd. Knoppen verbergen in React is geen beveiliging.

## 13. Cookie- en CSRF-instellingen: aandachtspunten vóór deployment

> **Toegepast in opdracht 6:** cookies `HttpOnly` + `SameSite=Strict`, online `Secure` (alleen HTTPS); CSRF-bescherming met antiforgery-token (`GET /api/security/csrf` → header `X-CSRF-TOKEN`, gecontroleerd op elke POST/PUT/DELETE); frontend en API achter één HTTPS-adres (Nginx stuurt `/api` door), dus geen CORS nodig. Zie §17–§19.


Lokaal is alles veilig genoeg, omdat de proxy alles op één origin zet. Bij het online zetten moet hier aandacht voor zijn:

| Punt | Nu (lokaal) | Vóór deployment |
|---|---|---|
| **HTTPS** | API draait via `http://localhost:5048` | alleen HTTPS; cookie met `Secure` (`CookieSecurePolicy.Always`), anders kan de cookie onderschept worden |
| **SameSite** | standaard `Lax`, werkt via de proxy | frontend en API op **hetzelfde domein** houden (bv. reverse proxy `/api`) zodat `Lax`/`Strict` kan. Bij verschillende domeinen is `SameSite=None; Secure` nodig, en dat verhoogt het CSRF-risico |
| **CSRF** | weinig risico: alleen localhost | de browser stuurt de cookie **automatisch** mee, dus een andere site kan een POST/PUT/DELETE uitlokken. Maatregel: antiforgery-token (ASP.NET `IAntiforgery`, token in header `X-XSRF-TOKEN`) en/of SameSite `Strict`/`Lax` met één domein |
| **CORS** | niet nodig (proxy) | alleen nodig als frontend en API op een ander domein staan: **alleen** het eigen frontend-domein toestaan met `AllowCredentials()`, nooit `*` |
| **Proxy** | Vite-proxy (alleen `npm run dev`) | `npm run build` → statische bestanden; de webserver of hosting moet `/api` naar de API sturen |
| **Cookie-levensduur** | `isPersistent: false` (sessiecookie) | korte geldigheid / sliding expiration bewust kiezen |
| **Lockout** | `lockoutOnFailure: false` | aanzetten tegen wachtwoord-raden |
| **Seeder** | draait alleen in Development | in productie geen testaccounts; beheerders apart aanmaken |

## 14. Testen en bouwen

**Backendtests** (vanuit de repo-map, Docker hoeft niet te draaien):
```bash
dotnet test
```
De tests starten de API in het geheugen (`WebApplicationFactory`) met een eigen SQLite-database en testen alle routes, inclusief 401/403/404/400.

**Frontend controleren en bouwen** (map `frontend`):
```bash
npm run lint     # ESLint: geen uitvoer = geen fouten
npm run build    # maakt de productieversie in frontend/dist
```

## 15. Toegankelijkheid

- Semantische HTML: `header`, `nav` (met `aria-label`), `main`, `section`, `article`, `footer`, lijsten met `ul`/`li`.
- Elk invoerveld heeft een `<label htmlFor>`. Foute velden krijgen `aria-invalid` en `aria-describedby` naar de foutmelding.
- Meldingen: `role="status"` (laden, gelukt) en `role="alert"` (fouten), zodat schermlezers ze voorlezen.
- Alles werkt met het **toetsenbord**: echte `<button>`- en `<Link>`-elementen, en `:focus-visible` laat zien waar je bent.

## 16. Veelvoorkomende fouten

| Fout | Oorzaak | Oplossing |
|---|---|---|
| `ECONNREFUSED` in de Vite-terminal | API draait niet | `dotnet run` in `portfolio-backend` |
| `npm error ENOENT package.json` | `npm run dev` in de verkeerde map | eerst `cd frontend` |
| `Connection refused` / databasefout | SQL Server-container staat uit | `docker start sqlserver` |
| `Login failed for user 'sa'` | wachtwoord connectionstring ≠ container | user secret opnieuw zetten (§4) |
| Inloggen geeft 401 met juiste seed-gegevens | gebruiker bestond al met een ouder wachtwoord | gebruiker verwijderen en API opnieuw starten (seeder maakt hem opnieuw) |
| 403 na rol toekennen | oude cookie | opnieuw inloggen |

---

# Opdracht 6 – Van lokaal naar live

**Live:** `https://portfolio-web.livelyisland-2b4d2f20.swedencentral.azurecontainerapps.io` · **Workflow:** `.github/workflows/ci-cd.yml`

## 17. Lokaal met Docker Compose

Drie containers, één netwerk, één benoemd volume:

| Service | Image | Poort | Wat |
|---|---|---|---|
| `db` | `mcr.microsoft.com/mssql/server:2022-latest` | `127.0.0.1:1434` (alleen voor migraties) | SQL Server, data in volume `portfolio-data` |
| `api` | eigen build `portfolio-backend/Dockerfile` | intern 8080 | ASP.NET Core API (`Server=db,1433`) |
| `web` | eigen build `frontend/Dockerfile` | **8080** | Nginx met React-productiebuild, stuurt `/api` door naar `api:8080` |

**Configuratie:** kopieer `.env.example` naar `.env` en vul de waarden in (`SA_PASSWORD`, `SEED_*`). `.env` staat in `.gitignore`.

**Starten (eerste keer):**
```bash
cp .env.example .env                 # waarden invullen
docker compose up -d --wait db       # database starten
cd portfolio-backend
dotnet ef database update --connection 'Server=localhost,1434;Database=Portfolio;User Id=sa;Password=<SA_PASSWORD>;TrustServerCertificate=True'
cd ..
docker compose up -d --build         # api + web bouwen en starten
```
Open **http://localhost:8080**. De seeder (Development) maakt de rollen en de Editor/Admin uit `.env` aan; registreren geeft Gast.

**Volume-test:** `docker compose up -d --force-recreate` vervangt de containers; het volume blijft en de data bestaat nog. `docker compose down -v` verwijdert ook het volume (data weg).

**Dockerfiles (multi-stage):** de API bouwt met de .NET SDK en draait op de ASP.NET-runtime; de frontend bouwt met Node (`npm ci` + `npm run build`) en draait op Nginx (`nginx-unprivileged`). `nginx.conf.template` stuurt `/api` naar `${API_URL}` en levert `index.html` voor onbekende paden, zodat een React-detailpagina na verversen werkt.

## 18. Publiceren op Azure (eenmalig inrichten)

| Onderdeel | Azure-dienst | Naam |
|---|---|---|
| map | Resource group (`swedencentral`) | `portfolio-rg` |
| images | Azure Container Registry (Basic) | `erimportfolioacr` |
| database | Azure SQL Database (serverless, gratis aanbieding) | server `erimportfolio-sql`, db `Portfolio` |
| containers | Container Apps Environment + 2 apps | `portfolio-env`, `portfolio-api` (interne ingress), `portfolio-web` (externe ingress, HTTPS) |
| GitHub-toegang | Managed identity + federated credential (OIDC) | `portfolio-github-id` (rol Contributor op `portfolio-rg`) |

**Database-schema:** eenmalig met EF-migraties vanaf de laptop (firewallregel voor eigen IP):
```bash
cd portfolio-backend
dotnet ef database update --connection 'Server=tcp:erimportfolio-sql.database.windows.net,1433;Database=Portfolio;User ID=portfolioadmin;Password=<SQL_WACHTWOORD>;Encrypt=True;TrustServerCertificate=False;'
```
De Azure-database begint met nieuwe testgegevens; gegevens van de laptop worden niet gekopieerd.

**Geheimen:** connectionstring en seed-wachtwoorden staan als **secrets** in de Container App `portfolio-api` (`secretref:`), niet in de image of de repository. GitHub kent alleen `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID` (geen wachtwoord: OIDC).

**Testrollen online:** de API draait als `Production` met `Seed__Run=true`, zodat de seeder de rollen en Editor/Admin (uit de secrets) aanmaakt. Nieuwe accounts via registratie krijgen Gast.

**Express-environment:** deze ondersteunt geen Azure Monitor-logs, geen managed identity voor de registry en geen werkende interne verbinding tussen apps. Daarom: de API heeft een **externe** ingress (HTTPS) en Nginx stuurt `/api` naar het publieke API-adres (`API_URL`); de browser praat alleen met de web-app, en de API controleert zelf login, rollen en CSRF. De API draait met `--min-replicas 1`, zodat hij niet in slaap valt. De API leest `X-Forwarded-Proto` (Forwarded Headers-middleware), zodat Secure-cookies werken achter de Azure-ingress. Verder: `--logs-destination none` en ophalen van images met de registry-admin-gegevens (automatisch als secret opgeslagen). Logs bekijken: `az containerapp logs show --name portfolio-api --resource-group portfolio-rg`.

## 19. Opnieuw publiceren (CI/CD)

Eén workflow met drie jobs:

| Job | Wanneer | Wat |
|---|---|---|
| `verify` | elke push | `dotnet test` + `npm ci && npm run build` |
| `publish` | alleen `main`, `needs: verify` | images bouwen en pushen: `erimportfolioacr.azurecr.io/portfolio-api:<commit-sha>` en `portfolio-web:<commit-sha>` |
| `deploy` | `needs: publish` | `az containerapp update --image ...:<commit-sha>` voor api en web |

Een mislukte `verify` blokkeert publish en deploy. Elke image-tag is de commit-hash, dus elke online versie is naar een commit te herleiden.

**Nieuwe versie publiceren:**
```bash
git checkout main
git merge development
git push backend main      # start verify → publish → deploy
```
Daarna in GitHub → Actions controleren en de live-site openen. Opnieuw inloggen na een publicatie kan nodig zijn.
