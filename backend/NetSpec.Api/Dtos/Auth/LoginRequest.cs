using System.ComponentModel.DataAnnotations;

namespace NetSpec.Api.Dtos.Auth;

public class LoginRequest
{
    [Required(ErrorMessage = "E-mail je obavezan.")]
    [EmailAddress(ErrorMessage = "E-mail nije ispravnog formata.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Lozinka je obavezna.")]
    public string Password { get; set; } = string.Empty;
}
