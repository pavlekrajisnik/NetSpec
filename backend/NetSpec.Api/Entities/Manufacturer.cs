namespace NetSpec.Api.Entities;

/// Proizvođač opreme (A-04), npr. MikroTik, Ubiquiti, TP-Link.
public class Manufacturer : ITimestamped
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;

    /// Putanja do logotipa; upload slika dolazi kasnije, uz fotografije proizvoda.
    public string? LogoPath { get; set; }

    public string? Website { get; set; }
    public string? Description { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
