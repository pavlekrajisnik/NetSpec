namespace NetSpec.Api.Entities;

/// Vrijednost jednog tehničkog atributa za jedan proizvod.
/// Popunjava se samo kolona koja odgovara tipu iz definicije.
public class ProductSpecValue
{
    public int Id { get; set; }

    public int ProductId { get; set; }
    public Product? Product { get; set; }

    public int DefinitionId { get; set; }
    public SpecificationDefinition? Definition { get; set; }

    public decimal? ValueNumber { get; set; }
    public string? ValueText { get; set; }
    public bool? ValueBoolean { get; set; }
}
