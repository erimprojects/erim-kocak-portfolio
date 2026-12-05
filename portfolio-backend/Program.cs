using Microsoft.EntityFrameworkCore; // nodig voor UseSqlServer
using Microsoft.OpenApi;             // nodig voor OpenApiInfo (Swagger)
using portfolio_backend.Data;        // PortfolioDb
using portfolio_backend.Services;    // de services en hun interfaces
using Microsoft.AspNetCore.Identity; // nodig voor Identity
using portfolio_backend.Models;      // nodig voor ApplicationUser
using portfolio_backend.Auth;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.HttpOverrides; // ForwardedHeaders

var builder = WebApplication.CreateBuilder(args);

// ===== SERVICES REGISTREREN (vóór Build) =====

// Controllers aanzetten + csrf token op alle schrijven de request(post,delete,put) get niet, get mag iedereen.
builder.Services.AddControllersWithViews(options => options.Filters.Add(new AutoValidateAntiforgeryTokenAttribute()));

// lokaal http mag een cookie zonder https, online azute alleen via https
var cookieSecure = builder.Environment.IsDevelopment() || builder.Environment.IsEnvironment("Testing")
    ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always; // bij sameasrequest is bij https afkomst en always binnen http

// antiforgery; react stuurt het token mee in deze header.
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Strict;
    options.Cookie.SecurePolicy = cookieSecure;
});
// Database: EF Core met SQL Server
// De connectionstring komt uit de user secrets (ConnectionStrings:Portfolio)
// AddDbContext registreert PortfolioDb als Scoped (één per request)
builder.Services.AddDbContext<PortfolioDb>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("Portfolio")));


builder.Services.AddScoped<ProjectService>();
builder.Services.AddScoped<BlogpostService>();
// identity registreren: zet Identity aan voor een API (cookie-login), en registreert UserManager<User> en SignInManager<User> in DI.
builder.Services.AddIdentityApiEndpoints<User>()
    .AddRoles<IdentityRole>() // rollen aanzetten die ik heb gemaakt + RoleManger vanuit de identity package
    .AddEntityFrameworkStores<PortfolioDb>(); // gebruikers en rollen opslaan in de database via ef core

    
// De inlogcookie van Identity veilig instellen
builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.HttpOnly = true;               // JavaScript kan hem niet lezen
    options.Cookie.SameSite = SameSiteMode.Strict; // niet meesturen vanaf andere sites
    options.Cookie.SecurePolicy = cookieSecure;    // online alleen via HTTPS
});
// autorisatie: policies registreren. Kanschrijven policy word de require role editor en of admin.
builder.Services.AddAuthorizationBuilder()
    .AddPolicy(Policies.KanSchrijven, policy => 
    policy.RequireRole(Roles.Editor, Roles.Admin));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Portfolio API", Version = "v1" });
});

// Achter Azure (en Nginx) komt het verzoek als http binnen. Azure zet in X-Forwarded-Proto
// dat de browser HTTPS gebruikte. Zo weet de API dat het verzoek veilig is (nodig voor Secure-cookies).
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownIPNetworks.Clear(); // proxy-adressen in Azure wisselen, dus niet vastleggen
    options.KnownProxies.Clear();
});

// ===== APP BOUWEN =====
var app = builder.Build();

// Als eerste: X-Forwarded-Proto lezen, zodat de rest van de app weet dat het HTTPS was
app.UseForwardedHeaders();

// Seeder: altijd in Development, en in Azure alleen als Seed:Run=true (bewuste keuze voor testaccounts)
if (app.Environment.IsDevelopment() || app.Configuration.GetValue<bool>("Seed:Run"))// tijdens ontwikkel de test data aanmaken, tijdens production dus echte server zal dit niet werken.
{
    await DbSeeder.SeedAsync(app.Services, app.Configuration); 
    // await omdat de dbseeder async is, wachten tot seed geladen is en dan start de app.
    // app.services = de di container in dbseeder.cs, app.configration = instelling inclusief de user-secrets list.
}

// ===== MIDDLEWARE (na Build) =====

// Swagger alleen tijdens het ontwikkelen
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();   // maakt swagger.json (de beschrijving van de API)
    app.UseSwaggerUI(c => // maakt de testpagina op /swagger
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Portfolio API v1");
    });
}

app.UseHttpsRedirection(); // stuurt http door naar https
// authentication en authorization op volgorde houden. 
app.UseAuthentication(); // leest cookie en valideert de gebruiker (User.Identity.IsAuthenticated)
app.UseAuthorization(); // checkt na de authentication wat de gebruiker mag doen (User.IsInRole("Editor"))

app.MapControllers(); // koppelt de routes uit de controllers ([Route], [HttpGet], ...)

app.Run(); // start de server

// maak de program class zichtbaar voor test project // zodat webapplicationFactory de api kan opstarten
public partial class Program
{
    
}