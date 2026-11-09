using System.ComponentModel.DataAnnotations;

namespace NetSpec.Api.Dtos.Account;

public class UpdateProfileRequest
{
    [Required(ErrorMessage = "Ime je obavezno.")]
    [RegularExpression(@"^[\p{L} \-]{2,50}$",
        ErrorMessage = "Ime mora imati 2–50 karaktera (slova, razmak i crtica).")]
    public string FirstName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Prezime je obavezno.")]
    [RegularExpression(@"^[\p{L} \-]{2,50}$",
        ErrorMessage = "Prezime mora imati 2–50 karaktera (slova, razmak i crtica).")]
    public string LastName { get; set; } = string.Empty;

    [RegularExpression(@"^[0-9 +/]{6,20}$",
        ErrorMessage = "Telefon može sadržati cifre, razmak, „+“ i „/“ (6–20 karaktera).")]
    public string? Phone { get; set; }

    // Podrazumijevana adresa dostave (opciono)
    [MaxLength(150, ErrorMessage = "Ulica i broj mogu imati najviše 150 karaktera.")]
    public string? AddressStreet { get; set; }

    [MaxLength(100, ErrorMessage = "Grad može imati najviše 100 karaktera.")]
    public string? AddressCity { get; set; }

    [MaxLength(20, ErrorMessage = "Poštanski broj može imati najviše 20 karaktera.")]
    public string? AddressPostalCode { get; set; }

    [MaxLength(100, ErrorMessage = "Država može imati najviše 100 karaktera.")]
    public string? AddressCountry { get; set; }
}
