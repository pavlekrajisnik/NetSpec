using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using NetSpec.Api.Entities;
using NetSpec.Api.Extensions;

namespace NetSpec.Api.Data;

/// Početno punjenje baze (Prilog B specifikacije): kategorije, atributi,
/// proizvođači i proizvodi. Pokreće se samo u razvoju i samo ako je katalog prazan.
public static class DataSeeder
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    public static async Task SeedAsync(AppDbContext db, string contentRootPath)
    {
        // Ako kategorije već postoje, ne diramo ništa
        if (await db.Categories.AnyAsync())
        {
            return;
        }

        var path = Path.Combine(contentRootPath, "Data", "Seed", "seed-data.json");
        if (!File.Exists(path))
        {
            return;
        }

        var json = await File.ReadAllTextAsync(path);
        var data = JsonSerializer.Deserialize<SeedData>(json, JsonOptions);

        if (data is null)
        {
            return;
        }

        // 1. Proizvođači
        var manufacturers = data.Manufacturers.Select(m => new Manufacturer
        {
            Name = m.Name,
            Slug = string.IsNullOrWhiteSpace(m.Slug) ? m.Name.ToSlug() : m.Slug,
            Website = m.Website,
            Description = m.Description
        }).ToList();

        db.Manufacturers.AddRange(manufacturers);
        await db.SaveChangesAsync();

        var manufacturerByName = manufacturers.ToDictionary(m => m.Name);
        var usedSlugs = new HashSet<string>();

        // 2. Kategorije sa atributima i proizvodima
        foreach (var categoryData in data.Categories)
        {
            var category = new Category
            {
                Name = categoryData.Name,
                Slug = string.IsNullOrWhiteSpace(categoryData.Slug)
                    ? categoryData.Name.ToSlug()
                    : categoryData.Slug,
                Description = categoryData.Description,
                Icon = categoryData.Icon,
                SortOrder = categoryData.SortOrder
            };

            db.Categories.Add(category);
            await db.SaveChangesAsync();

            var definitions = categoryData.Attributes.Select(a => new SpecificationDefinition
            {
                CategoryId = category.Id,
                Name = a.Name,
                Code = a.Code,
                DataType = Enum.Parse<SpecDataType>(a.DataType),
                Unit = a.Unit,
                Options = a.Options.Count > 0 ? JsonSerializer.Serialize(a.Options) : null,
                GroupName = a.GroupName,
                IsRequired = a.IsRequired,
                IsFilterable = a.IsFilterable,
                IsComparable = a.IsComparable,
                IsKey = a.IsKey,
                SortOrder = a.SortOrder
            }).ToList();

            db.SpecificationDefinitions.AddRange(definitions);
            await db.SaveChangesAsync();

            var definitionByCode = definitions.ToDictionary(d => d.Code);

            foreach (var productData in categoryData.Products)
            {
                if (!manufacturerByName.TryGetValue(productData.Manufacturer, out var manufacturer))
                {
                    continue; // nepoznat proizvođač u podacima se preskače
                }

                var product = new Product
                {
                    CategoryId = category.Id,
                    ManufacturerId = manufacturer.Id,
                    Name = productData.Name,
                    Slug = UniqueSlug(productData.Name, productData.Sku, usedSlugs),
                    Sku = productData.Sku,
                    ShortDescription = productData.ShortDescription,
                    Description = productData.Description,
                    Price = productData.Price,
                    Status = Enum.Parse<ProductStatus>(productData.Status),
                    IsFeatured = productData.IsFeatured
                };

                foreach (var (code, raw) in productData.Specs)
                {
                    if (!definitionByCode.TryGetValue(code, out var definition))
                    {
                        continue;
                    }

                    var value = new ProductSpecValue { DefinitionId = definition.Id };

                    switch (definition.DataType)
                    {
                        case SpecDataType.NUMBER:
                            value.ValueNumber = raw.GetDecimal();
                            break;

                        case SpecDataType.BOOLEAN:
                            value.ValueBoolean = raw.GetBoolean();
                            break;

                        default:
                            value.ValueText = raw.GetString();
                            break;
                    }

                    product.SpecValues.Add(value);
                }

                db.Products.Add(product);
            }

            await db.SaveChangesAsync();
        }
    }

    /// Slug se pravi od naziva; ako je zauzet, dodaje se SKU.
    private static string UniqueSlug(string name, string sku, HashSet<string> used)
    {
        var slug = name.ToSlug();

        if (slug.Length == 0 || !used.Add(slug))
        {
            slug = $"{slug}-{sku.ToSlug()}";
            used.Add(slug);
        }

        return slug;
    }

    // ----- oblik JSON fajla -----

    private sealed record SeedData(
        List<SeedManufacturer> Manufacturers,
        List<SeedCategory> Categories);

    private sealed record SeedManufacturer(
        string Name,
        string? Slug,
        string? Website,
        string? Description);

    private sealed record SeedCategory(
        string Name,
        string? Slug,
        string? Icon,
        int SortOrder,
        string? Description,
        List<SeedAttribute> Attributes,
        List<SeedProduct> Products);

    private sealed record SeedAttribute(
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
        int SortOrder);

    private sealed record SeedProduct(
        string Name,
        string Sku,
        string Manufacturer,
        decimal Price,
        string Status,
        bool IsFeatured,
        string? ShortDescription,
        string? Description,
        Dictionary<string, JsonElement> Specs);
}
