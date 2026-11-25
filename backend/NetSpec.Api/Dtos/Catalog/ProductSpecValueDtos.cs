using NetSpec.Api.Entities;

namespace NetSpec.Api.Dtos.Catalog;

/// Vrijednost atributa kako je klijent šalje.
public class ProductSpecValueRequest
{
    public int DefinitionId { get; set; }

    public decimal? ValueNumber { get; set; }
    public string? ValueText { get; set; }
    public bool? ValueBoolean { get; set; }
}

/// Vrijednost atributa kako je klijent dobija: uz vrijednost i opis atributa,
/// da frontend ne mora dodatno dohvatati definicije.
public record ProductSpecValueResponse(
    int DefinitionId,
    string Code,
    string Name,
    string DataType,
    string? Unit,
    string? GroupName,
    int SortOrder,
    decimal? ValueNumber,
    string? ValueText,
    bool? ValueBoolean)
{
    public static ProductSpecValueResponse From(ProductSpecValue value)
    {
        var definition = value.Definition!;

        return new ProductSpecValueResponse(
            value.DefinitionId,
            definition.Code,
            definition.Name,
            definition.DataType.ToString(),
            definition.Unit,
            definition.GroupName,
            definition.SortOrder,
            value.ValueNumber,
            value.ValueText,
            value.ValueBoolean);
    }
}
