using System.Security.Claims;
using Microsoft.IdentityModel.JsonWebTokens;

namespace NetSpec.Api.Extensions;

public static class ClaimsPrincipalExtensions
{
    // Čita ID prijavljenog korisnika iz tokena (claim "sub")
    public static int GetUserId(this ClaimsPrincipal principal) =>
        int.Parse(principal.FindFirstValue(JwtRegisteredClaimNames.Sub)!);
}
