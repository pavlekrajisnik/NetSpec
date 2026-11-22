using System.ComponentModel.DataAnnotations;

namespace NetSpec.Api.Dtos.Catalog;

/// Podaci za kreiranje i izmjenu kategorije (A-03).
public class CategoryRequest
{
    [Required(ErrorMessage = "Naziv je obavezan.")]
    [MaxLength(100, ErrorMessage = "Naziv može imati najviše 100 karaktera.")]
    public string Name { get; set; } = string.Empty;

    /// Ako se ne pošalje, pravi se automatski od naziva.
    [MaxLength(120, ErrorMessage = "Slug može imati najviše 120 karaktera.")]
    [RegularExpression(@"^[a-z0-9]+(-[a-z0-9]+)*$",
        ErrorMessage = "Slug može sadržati samo mala slova, cifre i crtice.")]
    public string? Slug { get; set; }

    public string? Description { get; set; }

    [MaxLength(50, ErrorMessage = "Ikona može imati najviše 50 karaktera.")]
    public string? Icon { get; set; }

    [Range(0, 999, ErrorMessage = "Redoslijed mora biti između 0 i 999.")]
    public int SortOrder { get; set; }
}
