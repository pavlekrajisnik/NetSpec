using System.ComponentModel.DataAnnotations;

namespace NetSpec.Api.Dtos.Catalog;

/// Podaci za kreiranje i izmjenu proizvođača (A-04).
public class ManufacturerRequest
{
    [Required(ErrorMessage = "Naziv je obavezan.")]
    [MaxLength(100, ErrorMessage = "Naziv može imati najviše 100 karaktera.")]
    public string Name { get; set; } = string.Empty;

    /// Ako se ne pošalje, pravi se automatski od naziva.
    [MaxLength(120, ErrorMessage = "Slug može imati najviše 120 karaktera.")]
    [RegularExpression(@"^[a-z0-9]+(-[a-z0-9]+)*$",
        ErrorMessage = "Slug može sadržati samo mala slova, cifre i crtice.")]
    public string? Slug { get; set; }

    [MaxLength(255, ErrorMessage = "Putanja logotipa može imati najviše 255 karaktera.")]
    public string? LogoPath { get; set; }

    [Url(ErrorMessage = "Web sajt mora biti ispravna adresa (npr. https://mikrotik.com).")]
    [MaxLength(255, ErrorMessage = "Web sajt može imati najviše 255 karaktera.")]
    public string? Website { get; set; }

    public string? Description { get; set; }
}
