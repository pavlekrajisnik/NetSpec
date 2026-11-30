using System.Globalization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetSpec.Api.Data;
using NetSpec.Api.Dtos.Catalog;
using NetSpec.Api.Dtos.Common;
using NetSpec.Api.Dtos.Shop;
using NetSpec.Api.Entities;

namespace NetSpec.Api.Controllers;

/// Javni katalog za prodavnicu (faza 3).
/// Odvojen od ProductsController jer ovdje nema prijave, ne prikazuju se
/// arhivirani proizvodi, a proizvod se traži po slugu umjesto po id-u.
[ApiController]
[Route("api/catalog")]
[AllowAnonymous]
public class CatalogController(AppDbContext db) : ControllerBase
{
    private const int MaxPageSize = 60;

    /// Kategorije za meni, sa brojem proizvoda u svakoj.
    [HttpGet("categories")]
    public async Task<ActionResult<List<ShopCategoryResponse>>> GetCategories()
    {
        var categories = await db.Categories
            .OrderBy(category => category.SortOrder)
            .ThenBy(category => category.Name)
            .ToListAsync();

        var counts = await VisibleProducts()
            .GroupBy(product => product.CategoryId)
            .Select(group => new { CategoryId = group.Key, Count = group.Count() })
            .ToDictionaryAsync(item => item.CategoryId, item => item.Count);

        return categories
            .Select(category => ShopCategoryResponse.From(
                category,
                counts.GetValueOrDefault(category.Id)))
            .ToList();
    }

    /// Lista proizvoda sa filterima, sortiranjem i paginacijom.
    /// Filteri po specifikacijama se šalju kao ponovljeni parametar:
    ///   ?spec=port_count:24-48&spec=poe:true&spec=upravljanje:Managed
    /// Proizvođač se takođe može ponoviti: ?manufacturer=mikrotik&manufacturer=cisco
    [HttpGet("products")]
    public async Task<ActionResult<PagedResponse<ShopProductListItemResponse>>> GetProducts(
        [FromQuery] string? search,
        [FromQuery] string? category,
        [FromQuery] List<string>? manufacturer,
        [FromQuery] List<string>? slug,
        [FromQuery] decimal? minPrice,
        [FromQuery] decimal? maxPrice,
        [FromQuery] bool? featured,
        [FromQuery] List<string>? spec,
        [FromQuery] string sort = "newest",
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 12)
    {
        page = Math.Max(page, 1);
        pageSize = Math.Clamp(pageSize, 1, MaxPageSize);

        IQueryable<Product> filtered = VisibleProducts()
            .Include(product => product.Category)
            .Include(product => product.Manufacturer)
            .Include(product => product.Images)
            .Include(product => product.SpecValues)
                .ThenInclude(value => value.Definition);

        Category? selectedCategory = null;

        if (!string.IsNullOrWhiteSpace(category))
        {
            // Ime "slug" je zauzeo parametar rute, pa lokalna promjenljiva ima svoje
            var wantedCategory = category.Trim();
            selectedCategory = await db.Categories.FirstOrDefaultAsync(
                item => item.Slug == wantedCategory);

            if (selectedCategory is null)
            {
                return NotFound(new { message = "Kategorija ne postoji." });
            }

            var selectedCategoryId = selectedCategory.Id;
            filtered = filtered.Where(product => product.CategoryId == selectedCategoryId);
        }

        // Korpa, lista želja i poređenje traže tačno određene proizvode
        if (slug is { Count: > 0 })
        {
            var wanted = slug.Select(item => item.Trim()).Distinct().ToList();
            filtered = filtered.Where(product => wanted.Contains(product.Slug));
        }

        if (manufacturer is { Count: > 0 })
        {
            // Više proizvođača odjednom: proizvod prolazi ako je bilo koji od njih
            var slugs = manufacturer
                .Select(item => item.Trim())
                .Where(item => item.Length > 0)
                .Distinct()
                .ToList();

            if (slugs.Count > 0)
            {
                filtered = filtered.Where(product => slugs.Contains(product.Manufacturer!.Slug));
            }
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            filtered = filtered.Where(product =>
                product.Name.Contains(term) ||
                product.Sku.Contains(term) ||
                product.Manufacturer!.Name.Contains(term));
        }

        if (minPrice is not null)
        {
            filtered = filtered.Where(product => product.Price >= minPrice);
        }

        if (maxPrice is not null)
        {
            filtered = filtered.Where(product => product.Price <= maxPrice);
        }

        if (featured == true)
        {
            filtered = filtered.Where(product => product.IsFeatured);
        }

        if (spec is { Count: > 0 })
        {
            if (selectedCategory is null)
            {
                return BadRequest(new
                {
                    message = "Filteri po specifikacijama rade samo uz izabranu kategoriju."
                });
            }

            var result = await ApplySpecFiltersAsync(filtered, selectedCategory.Id, spec);

            if (result.Error is not null)
            {
                return BadRequest(new { message = result.Error });
            }

            filtered = result.Query;
        }

        filtered = sort switch
        {
            "name" => filtered.OrderBy(product => product.Name),
            "price-asc" => filtered.OrderBy(product => product.Price),
            "price-desc" => filtered.OrderByDescending(product => product.Price),
            _ => filtered.OrderByDescending(product => product.CreatedAt)
        };

        var totalItems = await filtered.CountAsync();

        var products = await filtered
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var items = products.Select(ShopProductListItemResponse.From).ToList();

        return new PagedResponse<ShopProductListItemResponse>(items, page, pageSize, totalItems);
    }

    /// Jedan proizvod, po slugu iz adrese.
    [HttpGet("products/{slug}")]
    public async Task<ActionResult<ShopProductDetailResponse>> GetProduct(string slug)
    {
        var product = await VisibleProducts()
            .Include(item => item.Category)
            .Include(item => item.Manufacturer)
            .Include(item => item.Images)
            .Include(item => item.SpecValues)
                .ThenInclude(value => value.Definition)
            .FirstOrDefaultAsync(item => item.Slug == slug);

        return product is null ? NotFound() : ShopProductDetailResponse.From(product);
    }

    /// Podaci za bočni panel filtera jedne kategorije.
    /// Rasponi se računaju iz stvarnih proizvoda, da klizač ne nudi prazan opseg.
    [HttpGet("categories/{slug}/filters")]
    public async Task<ActionResult<ShopFiltersResponse>> GetFilters(string slug)
    {
        var category = await db.Categories.FirstOrDefaultAsync(item => item.Slug == slug);
        if (category is null)
        {
            return NotFound();
        }

        var inCategory = VisibleProducts().Where(product => product.CategoryId == category.Id);

        var productCount = await inCategory.CountAsync();

        // Na praznoj kategoriji Min/Max bi puknuli, pa se traži kroz decimal?
        var minPrice = await inCategory.MinAsync(product => (decimal?)product.Price) ?? 0;
        var maxPrice = await inCategory.MaxAsync(product => (decimal?)product.Price) ?? 0;

        var grouped = await inCategory
            .GroupBy(product => new
            {
                product.Manufacturer!.Id,
                product.Manufacturer.Name,
                product.Manufacturer.Slug
            })
            .Select(group => new ShopFilterManufacturerResponse(
                group.Key.Id,
                group.Key.Name,
                group.Key.Slug,
                group.Count()))
            .ToListAsync();

        var manufacturers = grouped.OrderBy(item => item.Name).ToList();

        var definitions = await db.SpecificationDefinitions
            .Where(definition => definition.CategoryId == category.Id && definition.IsFilterable)
            .OrderBy(definition => definition.SortOrder)
            .ThenBy(definition => definition.Name)
            .ToListAsync();

        var specs = new List<ShopSpecFilterResponse>();

        foreach (var definition in definitions)
        {
            decimal? min = null;
            decimal? max = null;

            if (definition.DataType == SpecDataType.NUMBER)
            {
                var numbers = inCategory
                    .SelectMany(product => product.SpecValues)
                    .Where(value => value.DefinitionId == definition.Id && value.ValueNumber != null);

                min = await numbers.MinAsync(value => value.ValueNumber);
                max = await numbers.MaxAsync(value => value.ValueNumber);
            }

            specs.Add(new ShopSpecFilterResponse(
                definition.Code,
                definition.Name,
                definition.DataType.ToString(),
                definition.Unit,
                definition.GroupName,
                definition.SortOrder,
                min,
                max,
                SpecOptions.Parse(definition.Options)));
        }

        return new ShopFiltersResponse(
            category.Slug,
            category.Name,
            productCount,
            minPrice,
            maxPrice,
            manufacturers,
            specs);
    }

    // ----- pomoćne metode -----

    /// Arhivirani proizvodi ne postoje za kupca.
    private IQueryable<Product> VisibleProducts() =>
        db.Products.Where(product => product.Status != ProductStatus.ARCHIVED);

    /// Svaki filter je zapis "kod:vrijednost". Oblik vrijednosti zavisi od tipa atributa:
    ///   NUMBER  → "24-48" (raspon), "24-" (od), "-48" (do) ili "24" (tačno)
    ///   BOOLEAN → "true" / "false"
    ///   ENUM    → jedna od dozvoljenih vrijednosti
    private async Task<(IQueryable<Product> Query, string? Error)> ApplySpecFiltersAsync(
        IQueryable<Product> query,
        int categoryId,
        List<string> filters)
    {
        var definitions = await db.SpecificationDefinitions
            .Where(definition => definition.CategoryId == categoryId && definition.IsFilterable)
            .ToListAsync();

        foreach (var filter in filters)
        {
            var separator = filter.IndexOf(':');
            if (separator <= 0)
            {
                return (query, $"Filter „{filter}“ nije u obliku kod:vrijednost.");
            }

            var code = filter[..separator].Trim();
            var raw = filter[(separator + 1)..].Trim();

            var definition = definitions.FirstOrDefault(item => item.Code == code);
            if (definition is null)
            {
                return (query, $"Atribut „{code}“ se ne može filtrirati u ovoj kategoriji.");
            }

            // Kopija zbog zatvaranja (closure) nad promjenljivom petlje
            var definitionId = definition.Id;

            switch (definition.DataType)
            {
                case SpecDataType.NUMBER:
                    var range = ParseRange(raw);
                    if (range is null)
                    {
                        return (query, $"Vrijednost „{raw}“ nije ispravan broj ili raspon.");
                    }

                    var (from, to) = range.Value;

                    // Jedan proizvod ima najviše jednu vrijednost po atributu
                    // (jedinstveni indeks), pa se donja i gornja granica smiju razdvojiti.
                    if (from is not null)
                    {
                        var lower = from.Value;
                        query = query.Where(product => product.SpecValues.Any(value =>
                            value.DefinitionId == definitionId && value.ValueNumber >= lower));
                    }

                    if (to is not null)
                    {
                        var upper = to.Value;
                        query = query.Where(product => product.SpecValues.Any(value =>
                            value.DefinitionId == definitionId && value.ValueNumber <= upper));
                    }

                    break;

                case SpecDataType.BOOLEAN:
                    if (!bool.TryParse(raw, out var flag))
                    {
                        return (query, $"Vrijednost „{raw}“ mora biti true ili false.");
                    }

                    query = query.Where(product => product.SpecValues.Any(value =>
                        value.DefinitionId == definitionId && value.ValueBoolean == flag));
                    break;

                default:
                    query = query.Where(product => product.SpecValues.Any(value =>
                        value.DefinitionId == definitionId && value.ValueText == raw));
                    break;
            }
        }

        return (query, null);
    }

    /// "24-48" → (24, 48) • "24-" → (24, null) • "-48" → (null, 48) • "24" → (24, 24)
    private static (decimal? From, decimal? To)? ParseRange(string raw)
    {
        if (raw.StartsWith('-'))
        {
            return TryNumber(raw[1..], out var onlyTo) ? (null, onlyTo) : null;
        }

        var parts = raw.Split('-', 2);

        if (!TryNumber(parts[0], out var from))
        {
            return null;
        }

        if (parts.Length == 1)
        {
            return (from, from);
        }

        if (parts[1].Length == 0)
        {
            return (from, null);
        }

        return TryNumber(parts[1], out var to) ? (from, to) : null;
    }

    /// Uvijek tačka kao decimalni znak, bez obzira na podešavanja servera.
    private static bool TryNumber(string text, out decimal value) =>
        decimal.TryParse(text, NumberStyles.Number, CultureInfo.InvariantCulture, out value);
}
