using NetSpec.Api.Entities;

namespace NetSpec.Api.Dtos.Catalog;

public record SpecificationDefinitionResponse(
    int Id,
    int CategoryId,
    string Name,
    string Code,
    string DataType,
    string? Unit,
    List<string> Options,
    string? GroupName,
    bool IsRequired,
    bool IsFilterable,
    bool IsComparable,
    bool IsKey,
    int SortOrder)
{
    public static SpecificationDefinitionResponse From(SpecificationDefinition definition) => new(
        definition.Id,
        definition.CategoryId,
        definition.Name,
        definition.Code,
        definition.DataType.ToString(),
        definition.Unit,
        SpecOptions.Parse(definition.Options),
        definition.GroupName,
        definition.IsRequired,
        definition.IsFilterable,
        definition.IsComparable,
        definition.IsKey,
        definition.SortOrder);
}
