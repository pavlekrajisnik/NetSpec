namespace NetSpec.Api.Entities;

/// Jedna slika proizvoda. Sam fajl leži na disku (wwwroot/uploads/products),
/// a u bazi se čuva samo putanja do njega.
public class ProductImage
{
    public int Id { get; set; }

    public int ProductId { get; set; }
    public Product? Product { get; set; }

    /// Putanja za pregledač, npr. "/uploads/products/ruter-5-a1b2c3.jpg".
    public string FilePath { get; set; } = string.Empty;

    /// Tekstualni opis slike (pristupačnost i SEO).
    public string? AltText { get; set; }

    /// Tačno jedna slika po proizvodu je glavna; ostale su galerija.
    public bool IsPrimary { get; set; }

    /// Redoslijed prikaza u galeriji.
    public int SortOrder { get; set; }

    public DateTime CreatedAt { get; set; }
}
