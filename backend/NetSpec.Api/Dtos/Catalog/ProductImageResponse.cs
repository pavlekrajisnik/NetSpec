using NetSpec.Api.Entities;

namespace NetSpec.Api.Dtos.Catalog;

/// Podaci o jednoj slici proizvoda.
public record ProductImageResponse(
    int Id,
    string FilePath,
    string? AltText,
    bool IsPrimary,
    int SortOrder)
{
    public static ProductImageResponse From(ProductImage image) => new(
        image.Id,
        image.FilePath,
        image.AltText,
        image.IsPrimary,
        image.SortOrder);
}
