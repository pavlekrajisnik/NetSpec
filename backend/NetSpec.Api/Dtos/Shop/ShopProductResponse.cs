using NetSpec.Api.Dtos.Catalog;
using NetSpec.Api.Entities;

namespace NetSpec.Api.Dtos.Shop;

/// Ključna specifikacija kao gotov tekst, za čip ispod naziva proizvoda.
public record ShopSpecChipResponse(string Name, string Value);

/// Proizvod u listi kataloga.
public record ShopProductListItemResponse(
    int Id,
    string Name,
    string Slug,
    string Sku,
    string CategoryName,
    string CategorySlug,
    string? CategoryIcon,
    string ManufacturerName,
    string ManufacturerSlug,
    decimal Price,
    string Status,
    bool IsFeatured,
    string? ShortDescription,
    string? ImagePath,
    List<ShopSpecChipResponse> KeySpecs)
{
    public static ShopProductListItemResponse From(Product product) => new(
        product.Id,
        product.Name,
        product.Slug,
        product.Sku,
        product.Category?.Name ?? "",
        product.Category?.Slug ?? "",
        product.Category?.Icon,
        product.Manufacturer?.Name ?? "",
        product.Manufacturer?.Slug ?? "",
        product.Price,
        product.Status.ToString(),
        product.IsFeatured,
        product.ShortDescription,
        ShopSpecFormatter.PrimaryImage(product),
        ShopSpecFormatter.KeyChips(product));
}

/// Pojedinačni proizvod sa svim specifikacijama i slikama.
public record ShopProductDetailResponse(
    int Id,
    string Name,
    string Slug,
    string Sku,
    string CategoryName,
    string CategorySlug,
    string? CategoryIcon,
    string ManufacturerName,
    string ManufacturerSlug,
    decimal Price,
    string Status,
    bool IsFeatured,
    string? ShortDescription,
    string? Description,
    List<string> ImagePaths,
    List<ProductSpecValueResponse> SpecValues)
{
    public static ShopProductDetailResponse From(Product product) => new(
        product.Id,
        product.Name,
        product.Slug,
        product.Sku,
        product.Category?.Name ?? "",
        product.Category?.Slug ?? "",
        product.Category?.Icon,
        product.Manufacturer?.Name ?? "",
        product.Manufacturer?.Slug ?? "",
        product.Price,
        product.Status.ToString(),
        product.IsFeatured,
        product.ShortDescription,
        product.Description,
        product.Images
            .OrderByDescending(image => image.IsPrimary)
            .ThenBy(image => image.SortOrder)
            .Select(image => image.FilePath)
            .ToList(),
        product.SpecValues
            .Where(value => value.Definition is not null)
            .OrderBy(value => value.Definition!.SortOrder)
            .Select(ProductSpecValueResponse.From)
            .ToList());
}

/// Pretvaranje vrijednosti iz baze u tekst spreman za prikaz.
public static class ShopSpecFormatter
{
    public static string? PrimaryImage(Product product) =>
        product.Images.FirstOrDefault(image => image.IsPrimary)?.FilePath
        ?? product.Images.OrderBy(image => image.SortOrder).FirstOrDefault()?.FilePath;

    public static List<ShopSpecChipResponse> KeyChips(Product product) =>
        product.SpecValues
            .Where(value => value.Definition is { IsKey: true })
            .OrderBy(value => value.Definition!.SortOrder)
            .Select(value => new ShopSpecChipResponse(
                value.Definition!.Name,
                Display(value)))
            .Where(chip => chip.Value.Length > 0)
            .ToList();

    /// Popunjena je samo kolona koja odgovara tipu, pa se bira po tipu.
    public static string Display(ProductSpecValue value)
    {
        var definition = value.Definition!;

        return definition.DataType switch
        {
            SpecDataType.NUMBER => value.ValueNumber is null
                ? ""
                : $"{value.ValueNumber.Value:0.###}{Suffix(definition.Unit)}",
            SpecDataType.BOOLEAN => value.ValueBoolean is null
                ? ""
                : value.ValueBoolean.Value ? "Da" : "Ne",
            _ => value.ValueText ?? ""
        };
    }

    private static string Suffix(string? unit) =>
        string.IsNullOrWhiteSpace(unit) ? "" : $" {unit}";
}
