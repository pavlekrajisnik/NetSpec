namespace NetSpec.Api.Entities;

/// Proizvod u ponudi (A-02) – centralni entitet kataloga.
public class Product : ITimestamped
{
    public int Id { get; set; }

    public int CategoryId { get; set; }
    public Category? Category { get; set; }

    public int ManufacturerId { get; set; }
    public Manufacturer? Manufacturer { get; set; }

    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;

    /// Šifra artikla, jedinstvena u cijelom katalogu.
    public string Sku { get; set; } = string.Empty;

    public string? ShortDescription { get; set; }
    public string? Description { get; set; }

    /// Redovna cijena sa PDV-om.
    public decimal Price { get; set; }

    public ProductStatus Status { get; set; } = ProductStatus.ACTIVE;
    public bool IsFeatured { get; set; }

    /// Vrijednosti tehničkih atributa (druga polovina EAV modela).
    public List<ProductSpecValue> SpecValues { get; set; } = [];

    /// Glavna slika i galerija.
    public List<ProductImage> Images { get; set; } = [];

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
