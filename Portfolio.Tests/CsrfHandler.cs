using System.Net.Http.Json;

namespace Portfolio.Tests;

// Doet in de tests wat client.js in React doet:
// vóór elke POST/PUT/DELETE eerst een CSRF-token ophalen en in de header zetten.
public class CsrfHandler : DelegatingHandler
{
    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
    {
        if (request.Method != HttpMethod.Get)
        {
            // Token ophalen; de antiforgery-cookie wordt door de cookie-handler bewaard
            var tokenRequest = new HttpRequestMessage(HttpMethod.Get, new Uri(request.RequestUri!, "/api/security/csrf"));
            var tokenResponse = await base.SendAsync(tokenRequest, ct);
            var data = await tokenResponse.Content.ReadFromJsonAsync<CsrfResponse>(ct);

            request.Headers.Add("X-CSRF-TOKEN", data!.Token);
        }
        return await base.SendAsync(request, ct);
    }

    private record CsrfResponse(string Token);
}
