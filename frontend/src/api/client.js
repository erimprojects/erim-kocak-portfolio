// als eerst ga ik teksten geven per statuscode zodat de gebruiker begrijpt wat er mis gaat als er iets misgaat.
const meldingen = {
  400: "De invoer klopt niet.",
  401: "Je bent niet ingelogd. Log in om dit te doen.",
  403: "Je hebt geen rechten voor deze actie. Alleen een Editor of Admin mag dit.",
  404: "Niet gevonden.",
};

// hier gaan we overerfen van error ingebouwde error klasse van javascript. zodat we error met statuscode kunnen geven.
export class ApiError extends Error{
    constructor(status, message){
        super(message)
        this.status = status;
    }
}

//hier gaan we ervoor zorgen dat de foutdetails van api antwoord worden gelezen.
async function leesFoutdetails(response){
    try{ // hierbij trycatch aangezien er statuscodes zijn waarbij geen api geen json stuurt bv bij 401 of 403. trycatch regelt dat de functie dan niet crasht.
        const data = await response.json();
        // identity (register) stuurt lijst met teksten terug.
        if (Array.isArray(data)) return data.join(" ");
        // [apicontroller]- validatie stuurt erros
        if (data.errors) return Object.values(data.errors).flat().join(" ");
    } catch{
        // hier catch die dus 401,403 maar hoeft niks gebeuren dus geen code ervoor
    }
    return null; // geen lijst of errors of en wel json gekregen.
}

// nu bouw ik de functie die de verzoeken doet.
// path   = bv. "/projects" of "/projects/3"
// method = GET, POST, PUT of DELETE (standaard GET)
// body   = de data die je meestuurt (bij POST/PUT)
// signal = om een verzoek af te breken (komt in Fase 4)

export async function apiRequest(path, {method = "GET", body, signal} = {}) {
    const response = await fetch(`/api${path}`, {
    method, 
    signal,
    credentials: "include", // stuurt de inlog cookie mee
    // alleen als er een body is zeg tegen de api dat het een json is. ook checken of body eris zo ja korte ifelse met ? zo ja contentype.. anders lege header oor : {}.
    headers: body !== undefined ? { "Content-Type": "application/json" } : {}, 
    // object in json tekst 
    body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if(!response.ok){
        const details = await leesFoutdetails(response);
        const tekst = details ?? meldingen[response.status] ?? "Er ging iets mis.";// ?? zorgt ervoor dat die meldinge[response.status] pakt en als bij undefined of null de rechter waarde dus "er ging iets mis".
        throw new ApiError(response.status, tekst);
    }

    // 204 bij put of delete dus, geen data 
    if(response.status === 204) return null;

  // Anders: lees de tekst. Leeg (bv. bij login)? Geef null. Anders JSON → object.
  const tekst = await response.text();
  return tekst ? JSON.parse(tekst) : null;
}