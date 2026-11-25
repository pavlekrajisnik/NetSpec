using System.ComponentModel.DataAnnotations;
using NetSpec.Api.Entities;

namespace NetSpec.Api.Dtos.Catalog;

/// Podaci za kreiranje i izmjenu proizvoda (A-02).
public class ProductRequest
{
    [Range(1, int.MaxValue, ErrorMessage = "Kategorija je obavezna.")]
    public int CategoryId { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Proizvođač je obavezan.")]
    public int ManufacturerId { get; set; }

    [Required(ErrorMessage = "Naziv je obavezan.")]
    [StringLength(150, MinimumLength = 3, ErrorMessage = "Naziv mora imati 3–150 karaktera.")]
    public string Name { get; set; } = string.Empty;

    /// Ako se ne pošalje, pravi se automatski od naziva.
    [MaxLength(170, ErrorMessage = "Slug može imati najviše 170 karaktera.")]
    [RegularExpression(@"^[a-z0-9]+(-[a-z0-9]+)*$",
        ErrorMessage = "Slug može sadržati samo mala slova, cifre i crtice.")]
    public string? Slug { get; set; }

    [Required(ErrorMessage = "SKU je obavezan.")]
    [MaxLength(50, ErrorMessage = "SKU može imati najviše 50 karaktera.")]
    public string Sku { get; set; } = string.Empty;

    [MaxLength(300, ErrorMessage = "Kratak opis može imati najviše 300 karaktera.")]
    public string? ShortDescription { get; set; }

    public string? Description { get; set; }

    [Range(0.01, 9999999.99, ErrorMessage = "Cijena mora biti veća od nule.")]
    public decimal Price { get; set; }

    [Required(ErrorMessage = "Status je obavezan.")]
    [EnumDataType(typeof(ProductStatus),
        ErrorMessage = "Status mora biti ACTIVE, UNAVAILABLE ili ARCHIVED.")]
    public string Status { get; set; } = string.Empty;

    public bool IsFeatured { get; set; }

    /// Vrijednosti tehničkih atributa izabrane kategorije.
    public List<ProductSpecValueRequest> SpecValues { get; set; } = [];
}

/// Brza promjena statusa iz liste proizvoda (A-06).
public class ProductStatusRequest
{
    [Required(ErrorMessage = "Status je obavezan.")]
    [EnumDataType(typeof(ProductStatus),
        ErrorMessage = "Status mora biti ACTIVE, UNAVAILABLE ili ARCHIVED.")]
    public string Status { get; set; } = string.Empty;
}
