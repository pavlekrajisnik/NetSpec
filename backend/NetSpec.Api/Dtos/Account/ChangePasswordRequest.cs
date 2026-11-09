using System.ComponentModel.DataAnnotations;

namespace NetSpec.Api.Dtos.Account;

public class ChangePasswordRequest
{
    [Required(ErrorMessage = "Trenutna lozinka je obavezna.")]
    public string CurrentPassword { get; set; } = string.Empty;

    [Required(ErrorMessage = "Nova lozinka je obavezna.")]
    [RegularExpression(@"^(?=.*\p{L})(?=.*\d).{8,}$",
        ErrorMessage = "Lozinka mora imati najmanje 8 karaktera, bar jedno slovo i jednu cifru.")]
    public string NewPassword { get; set; } = string.Empty;

    [Required(ErrorMessage = "Potvrda nove lozinke je obavezna.")]
    [Compare(nameof(NewPassword), ErrorMessage = "Lozinke se ne poklapaju.")]
    public string ConfirmNewPassword { get; set; } = string.Empty;
}
