using NetSpec.Api.Entities;

namespace NetSpec.Api.Dtos.Catalog;

public record CategoryResponse(
    int Id,
    string Name,
    string Slug,
    string? Description,
    string? Icon,
    int SortOrder)
{
    public static CategoryResponse From(Category category) => new(
        category.Id,
        category.Name,
        category.Slug,
        category.Description,
        category.Icon,
        category.SortOrder);
}
