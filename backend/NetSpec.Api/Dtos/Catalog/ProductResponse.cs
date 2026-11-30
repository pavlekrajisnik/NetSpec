using NetSpec.Api.Entities;

namespace NetSpec.Api.Dtos.Catalog;

/// Red u tabeli proizvoda (A-02, lista).
public record ProductListItemResponse(
    int Id,
    string Name,
    string Slug,
    string Sku,
    int CategoryId,
    string CategoryName,
    int ManufacturerId,
    string ManufacturerName,
    decimal Price,
    string Status,
    bool IsFeatured,
    string? PrimaryImagePath,
    DateTime CreatedAt)
{
    public static ProductListItemResponse From(Product product) => new(
        product.Id,
        product.Name,
        product.Slug,
        product.Sku,
        product.CategoryId,
        product.Category?.Name ?? "",
        product.ManufacturerId,
        product.Manufacturer?.Name ?? "",
        product.Price,
        product.Status.ToString(),
        product.IsFeatured,
        product.Images.FirstOrDefault(image => image.IsPrimary)?.FilePath,
        product.CreatedAt);
}

/// Pojedinačni proizvod sa svim podacima i specifikacijama.
public record ProductResponse(
    int Id,
    string Name,
    string Slug,
    string Sku,
    int CategoryId,
    string CategoryName,
    int ManufacturerId,
    string ManufacturerName,
    string? ShortDescription,
    string? Description,
    decimal Price,
    string Status,
    bool IsFeatured,
    List<ProductSpecValueResponse> SpecValues,
    List<ProductImageResponse> Images,
    DateTime CreatedAt,
    DateTime UpdatedAt)
{
    public static ProductResponse From(Product product) => new(
        product.Id,
        product.Name,
        product.Slug,
        product.Sku,
        product.CategoryId,
        product.Category?.Name ?? "",
        product.ManufacturerId,
        product.Manufacturer?.Name ?? "",
        product.ShortDescription,
        product.Description,
        product.Price,
        product.Status.ToString(),
        product.IsFeatured,
        product.SpecValues
            .Where(value => value.Definition is not null)
            .OrderBy(value => value.Definition!.SortOrder)
            .Select(ProductSpecValueResponse.From)
            .ToList(),
        product.Images
            .OrderByDescending(image => image.IsPrimary)
            .ThenBy(image => image.SortOrder)
            .Select(ProductImageResponse.From)
            .ToList(),
        product.CreatedAt,
        product.UpdatedAt);
}
