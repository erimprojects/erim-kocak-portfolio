// export default dit component mag app.jsx importerenen.
export default function WhoAmIPage(){
    return (
        <section>
        <h2>Wie ben ik?</h2>
        <p>
            Ik ben Erim Kocak, tweedejaars student HBO-ICT Software Engineering aan De Haagse Hogeschool.
            Ik woon in de regio Rotterdam.
        </p>
        <p>
            Naast mijn studie bouw ik websites voor klanten, zoals een barbershop en een reinigingsbedrijf.
            Ook heb ik een eigen iOS-app gemaakt: MuayCamp, een trainingslog voor Muay Thai en kickboksen.
        </p>
        <p>
            Op school werk ik met C# en ASP.NET Core voor de backend, en met React voor de frontend.
            Deze portfoliosite is daar een voorbeeld van: een eigen API met een database, inloggen en rollen.
        </p>
        <p>
            Ik vind het leuk om iets te bouwen dat echt gebruikt wordt. Later wil ik me verder verdiepen in cybersecurity.
        </p>
        <p>Bekijk mijn projecten en blogposts via het menu bovenaan.</p>
        <p>
            {/* target="_blank" = nieuw tabblad, rel="noreferrer" = LinkedIn ziet niet van welke site je komt */}
            <a href="https://www.linkedin.com/in/erim-kocak-69458928b/" target="_blank" rel="noreferrer">
                Bekijk mijn LinkedIn-profiel
            </a>
        </p>
        </section>
    );
}
