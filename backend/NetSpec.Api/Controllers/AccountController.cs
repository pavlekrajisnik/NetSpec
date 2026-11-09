using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using NetSpec.Api.Data;
using NetSpec.Api.Dtos.Account;
using NetSpec.Api.Entities;
using NetSpec.Api.Extensions;

namespace NetSpec.Api.Controllers;

[ApiController]
[Route("api/account")]
[Authorize]
public class AccountController(AppDbContext db, IPasswordHasher<User> passwordHasher) : ControllerBase
{
    // K-04: profil prijavljenog korisnika
    [HttpGet("profile")]
    public async Task<ActionResult<ProfileResponse>> GetProfile()
    {
        var user = await GetCurrentUserAsync();
        if (user is null)
        {
            return Unauthorized();
        }

        return ProfileResponse.From(user);
    }

    // K-04: izmjena ličnih podataka i adrese (e-mail se ne mijenja)
    [HttpPut("profile")]
    public async Task<ActionResult<ProfileResponse>> UpdateProfile(UpdateProfileRequest request)
    {
        var user = await GetCurrentUserAsync();
        if (user is null)
        {
            return Unauthorized();
        }

        user.FirstName = request.FirstName.Trim();
        user.LastName = request.LastName.Trim();
        user.Phone = Clean(request.Phone);
        user.AddressStreet = Clean(request.AddressStreet);
        user.AddressCity = Clean(request.AddressCity);
        user.AddressPostalCode = Clean(request.AddressPostalCode);
        user.AddressCountry = Clean(request.AddressCountry);

        await db.SaveChangesAsync();

        return ProfileResponse.From(user);
    }

    // K-04: promjena lozinke uz provjeru trenutne lozinke
    [HttpPut("password")]
    public async Task<IActionResult> ChangePassword(ChangePasswordRequest request)
    {
        var user = await GetCurrentUserAsync();
        if (user is null)
        {
            return Unauthorized();
        }

        var result = passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.CurrentPassword);
        if (result == PasswordVerificationResult.Failed)
        {
            return BadRequest(new { message = "Trenutna lozinka nije ispravna." });
        }

        user.PasswordHash = passwordHasher.HashPassword(user, request.NewPassword);
        await db.SaveChangesAsync();

        return NoContent();
    }

    // Pronalazi prijavljenog korisnika na osnovu ID-ja iz tokena; deaktiviran nalog se tretira kao neprijavljen
    private async Task<User?> GetCurrentUserAsync()
    {
        var user = await db.Users.FindAsync(User.GetUserId());
        return user is { IsActive: true } ? user : null;
    }

    // Prazan tekst ili samo razmaci se čuvaju kao NULL
    private static string? Clean(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
