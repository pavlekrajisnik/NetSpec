using System.ComponentModel.DataAnnotations;

namespace NetSpec.Api.Dtos.Auth;

public class RegisterRequest
{
    [Required(ErrorMessage = "Ime je obavezno.")]
    [RegularExpression(@"^[\p{L} \-]{2,50}$",
        ErrorMessage = "Ime mora imati 2–50 karaktera (slova, razmak i crtica).")]
    public string FirstName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Prezime je obavezno.")]
    [RegularExpression(@"^[\p{L} \-]{2,50}$",
        ErrorMessage = "Prezime mora imati 2–50 karaktera (slova, razmak i crtica).")]
    public string LastName { get; set; } = string.Empty;

    [Required(ErrorMessage = "E-mail je obavezan.")]
    [EmailAddress(ErrorMessage = "E-mail nije ispravnog formata.")]
    [MaxLength(255, ErrorMessage = "E-mail može imati najviše 255 karaktera.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Lozinka je obavezna.")]
    [RegularExpression(@"^(?=.*\p{L})(?=.*\d).{8,}$",
        ErrorMessage = "Lozinka mora imati najmanje 8 karaktera, bar jedno slovo i jednu cifru.")]
    public string Password { get; set; } = string.Empty;

    [Required(ErrorMessage = "Potvrda lozinke je obavezna.")]
    [Compare(nameof(Password), ErrorMessage = "Lozinke se ne poklapaju.")]
    public string ConfirmPassword { get; set; } = string.Empty;

    [RegularExpression(@"^[0-9 +/]{6,20}$",
        ErrorMessage = "Telefon može sadržati cifre, razmak, „+“ i „/“ (6–20 karaktera).")]
    public string? Phone { get; set; }
}
