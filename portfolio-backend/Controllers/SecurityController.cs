using Microsoft.AspNetCore.Antiforgery; // IAntiforgery: de ingebouwde CSRF-dienst
using Microsoft.AspNetCore.Mvc;

namespace portfolio_backend.Controllers;

[ApiController]
[Route("api/security")]

public class SecurityController : ControllerBase
{

    // net als usermanager maken we een dependency injection voor de antiforgery dienst.
    private readonly IAntiforgery _antiforgery;

    public SecurityController(IAntiforgery antiforgery)
    {
        _antiforgery = antiforgery; 
    }

    [HttpGet("csrf")]
    public IActionResult Csrf()
    {
        //zet antiforgery cookie in het antwoord, maak het bijbehorende token dat react in de header meestuurt.
        var tokens = _antiforgery.GetAndStoreTokens(HttpContext);

        // request token voor in de headers x csrf token
        return Ok(new { token = tokens.RequestToken});
    }
}