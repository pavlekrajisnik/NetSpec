using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using NetSpec.Api.Data;
using NetSpec.Api.Dtos.Auth;
using NetSpec.Api.Entities;
using NetSpec.Api.Services;

namespace NetSpec.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(
    AppDbContext db,
    IPasswordHasher<User> passwordHasher,
    TokenService tokenService) : ControllerBase
{
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request)
    {
        // E-mail čuvamo malim slovima i bez razmaka (BR-01)
        var email = request.Email.Trim().ToLowerInvariant();

        if (await db.Users.AnyAsync(u => u.Email == email))
        {
            return Conflict(new { message = "Nalog sa ovom e-mail adresom već postoji." });
        }

        var user = new User
        {
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Email = email,
            Phone = string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim()
        };

        user.PasswordHash = passwordHasher.HashPassword(user, request.Password);

        db.Users.Add(user);
        await db.SaveChangesAsync();

        // K-01: korisnik je nakon registracije odmah prijavljen
        var response = new AuthResponse(tokenService.CreateToken(user), UserResponse.From(user));
        return StatusCode(StatusCodes.Status201Created, response);
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == email);

        // K-02: ista poruka i kad nalog ne postoji i kad je lozinka pogrešna
        if (user is null)
        {
            return Unauthorized(new { message = "Pogrešan e-mail ili lozinka." });
        }

        var result = passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (result == PasswordVerificationResult.Failed)
        {
            return Unauthorized(new { message = "Pogrešan e-mail ili lozinka." });
        }

        // K-02: deaktiviran nalog se ne može prijaviti
        if (!user.IsActive)
        {
            return StatusCode(StatusCodes.Status403Forbidden,
                new { message = "Nalog je deaktiviran. Obratite se podršci." });
        }

        // Ako je heš napravljen starijim podešavanjima, obnavljamo ga
        if (result == PasswordVerificationResult.SuccessRehashNeeded)
        {
            user.PasswordHash = passwordHasher.HashPassword(user, request.Password);
            await db.SaveChangesAsync();
        }

        return Ok(new AuthResponse(tokenService.CreateToken(user), UserResponse.From(user)));
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UserResponse>> Me()
    {
        // "User" ovdje je prijavljeni korisnik iz tokena (ne entitet User)
        var userId = int.Parse(User.FindFirstValue(JwtRegisteredClaimNames.Sub)!);

        var user = await db.Users.FindAsync(userId);

        // K-02: server pri zaštićenom zahtjevu provjerava da je nalog i dalje aktivan
        if (user is null || !user.IsActive)
        {
            return Unauthorized();
        }

        return UserResponse.From(user);
    }
}
