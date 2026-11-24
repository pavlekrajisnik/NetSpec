namespace NetSpec.Api.Entities;

/// Opis jednog tehničkog atributa unutar kategorije (A-05).
/// Ne čuva vrijednost, nego pravila: kako se zove, kojeg je tipa i gdje se prikazuje.
public class SpecificationDefinition : ITimestamped
{
    public int Id { get; set; }

    public int CategoryId { get; set; }
    public Category? Category { get; set; }

    /// Naziv za prikaz, npr. "Broj portova".
    public string Name { get; set; } = string.Empty;

    /// Tehnički ključ, jedinstven u kategoriji, npr. "port_count"; koristi se u filterima.
    public string Code { get; set; } = string.Empty;

    public SpecDataType DataType { get; set; } = SpecDataType.TEXT;

    /// Jedinica za prikaz (W, Mbps, m, U); opciono.
    public string? Unit { get; set; }

    /// Dozvoljene vrijednosti za ENUM, čuvaju se kao JSON niz.
    public string? Options { get; set; }

    /// Grupa u tabeli specifikacija, npr. "Portovi".
    public string? GroupName { get; set; }

    public bool IsRequired { get; set; }
    public bool IsFilterable { get; set; }
    public bool IsComparable { get; set; }

    /// Prikazuje se kao čip na kartici proizvoda (najviše 3 po kategoriji).
    public bool IsKey { get; set; }

    public int SortOrder { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
