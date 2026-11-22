namespace NetSpec.Api.Entities;

/// Kategorija proizvoda (A-03). Jednonivoska: nema podkategorija.
public class Category : ITimestamped
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }

    /// Ključ ikone iz skupa ikona aplikacije (npr. "router").
    public string? Icon { get; set; }

    /// Redoslijed prikaza u meniju i filterima.
    public int SortOrder { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
