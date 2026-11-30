using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetSpec.Api.Data;
using NetSpec.Api.Dtos.Catalog;
using NetSpec.Api.Dtos.Common;
using NetSpec.Api.Entities;
using NetSpec.Api.Extensions;
using NetSpec.Api.Services;

namespace NetSpec.Api.Controllers;

/// Upravljanje proizvodima u admin panelu (A-02).
/// Javni katalog dobija svoj kontroler u fazi 3, jer prikazuje drugačiji skup podataka
/// i ne smije prikazivati arhivirane proizvode.
[ApiController]
[Route("api/products")]
[Authorize(Roles = "ADMIN")]
public class ProductsController(AppDbContext db, ImageStorage storage) : ControllerBase
{
    private const int MaxPageSize = 100;

    [HttpGet]
    public async Task<ActionResult<PagedResponse<ProductListItemResponse>>> GetAll(
        [FromQuery] string? search,
        [FromQuery] int? categoryId,
        [FromQuery] int? manufacturerId,
        [FromQuery] string? status,
        [FromQuery] string sort = "newest",
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        page = Math.Max(page, 1);
        pageSize = Math.Clamp(pageSize, 1, MaxPageSize);

        var query = db.Products
            .Include(p => p.Category)
            .Include(p => p.Manufacturer)
            .Include(p => p.Images)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(p => p.Name.Contains(term) || p.Sku.Contains(term));
        }

        if (categoryId is not null)
        {
            query = query.Where(p => p.CategoryId == categoryId);
        }

        if (manufacturerId is not null)
        {
            query = query.Where(p => p.ManufacturerId == manufacturerId);
        }

        if (Enum.TryParse<ProductStatus>(status, out var parsedStatus))
        {
            query = query.Where(p => p.Status == parsedStatus);
        }

        query = sort switch
        {
            "name" => query.OrderBy(p => p.Name),
            "price-asc" => query.OrderBy(p => p.Price),
            "price-desc" => query.OrderByDescending(p => p.Price),
            _ => query.OrderByDescending(p => p.CreatedAt)
        };

        // Ukupan broj se broji prije paginacije, da se zna koliko ima strana
        var totalItems = await query.CountAsync();

        var products = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var items = products.Select(ProductListItemResponse.From).ToList();

        return new PagedResponse<ProductListItemResponse>(items, page, pageSize, totalItems);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProductResponse>> GetById(int id)
    {
        var product = await LoadFullAsync(id);

        return product is null ? NotFound() : ProductResponse.From(product);
    }

    [HttpPost]
    public async Task<ActionResult<ProductResponse>> Create(ProductRequest request)
    {
        var name = request.Name.Trim();
        var slug = BuildSlug(request.Slug, name);
        var sku = request.Sku.Trim().ToUpperInvariant();

        var problem = await ValidateBasicsAsync(null, request, slug, sku);
        if (problem is not null)
        {
            return problem;
        }

        var product = new Product
        {
            CategoryId = request.CategoryId,
            ManufacturerId = request.ManufacturerId,
            Name = name,
            Slug = slug,
            Sku = sku,
            ShortDescription = Clean(request.ShortDescription),
            Description = Clean(request.Description),
            Price = request.Price,
            Status = Enum.Parse<ProductStatus>(request.Status),
            IsFeatured = request.IsFeatured
        };

        var specResult = await BuildSpecValuesAsync(request.CategoryId, request.SpecValues);
        if (specResult.Error is not null)
        {
            return specResult.Error;
        }

        product.SpecValues = specResult.Values;

        db.Products.Add(product);
        await db.SaveChangesAsync();

        var saved = await LoadFullAsync(product.Id);

        return CreatedAtAction(nameof(GetById), new { id = product.Id }, ProductResponse.From(saved!));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<ProductResponse>> Update(int id, ProductRequest request)
    {
        var product = await db.Products
            .Include(p => p.SpecValues)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product is null)
        {
            return NotFound();
        }

        var name = request.Name.Trim();
        var slug = BuildSlug(request.Slug, name);
        var sku = request.Sku.Trim().ToUpperInvariant();

        var problem = await ValidateBasicsAsync(id, request, slug, sku);
        if (problem is not null)
        {
            return problem;
        }

        var specResult = await BuildSpecValuesAsync(request.CategoryId, request.SpecValues);
        if (specResult.Error is not null)
        {
            return specResult.Error;
        }

        product.CategoryId = request.CategoryId;
        product.ManufacturerId = request.ManufacturerId;
        product.Name = name;
        product.Slug = slug;
        product.Sku = sku;
        product.ShortDescription = Clean(request.ShortDescription);
        product.Description = Clean(request.Description);
        product.Price = request.Price;
        product.Status = Enum.Parse<ProductStatus>(request.Status);
        product.IsFeatured = request.IsFeatured;

        MergeSpecValues(product, specResult.Values);

        await db.SaveChangesAsync();

        var saved = await LoadFullAsync(id);

        return ProductResponse.From(saved!);
    }

    /// Brza promjena statusa iz liste (A-06).
    [HttpPatch("{id:int}/status")]
    public async Task<ActionResult<ProductListItemResponse>> ChangeStatus(
        int id,
        ProductStatusRequest request)
    {
        var product = await db.Products
            .Include(p => p.Category)
            .Include(p => p.Manufacturer)
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product is null)
        {
            return NotFound();
        }

        product.Status = Enum.Parse<ProductStatus>(request.Status);
        await db.SaveChangesAsync();

        return ProductListItemResponse.From(product);
    }

    /// Trajno brisanje; kasnije se dodaje provjera da proizvod nije u narudžbama.
    /// Preporučeni način uklanjanja je status ARCHIVED.
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var product = await db.Products
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product is null)
        {
            return NotFound();
        }

        // Redove u bazi briše kaskada, ali fajlove na disku moramo sami
        foreach (var image in product.Images)
        {
            storage.Delete(image.FilePath);
        }

        db.Products.Remove(product);
        await db.SaveChangesAsync();

        return NoContent();
    }

    // ----- pomoćne metode -----

    private async Task<Product?> LoadFullAsync(int id) =>
        await db.Products
            .Include(p => p.Category)
            .Include(p => p.Manufacturer)
            .Include(p => p.SpecValues)
                .ThenInclude(v => v.Definition)
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == id);

    private async Task<ActionResult?> ValidateBasicsAsync(
        int? currentId,
        ProductRequest request,
        string slug,
        string sku)
    {
        if (slug.Length == 0)
        {
            return BadRequest(new { message = "Slug se ne može napraviti od ovog naziva. Unesite ga ručno." });
        }

        if (!await db.Categories.AnyAsync(c => c.Id == request.CategoryId))
        {
            return BadRequest(new { message = "Izabrana kategorija ne postoji." });
        }

        if (!await db.Manufacturers.AnyAsync(m => m.Id == request.ManufacturerId))
        {
            return BadRequest(new { message = "Izabrani proizvođač ne postoji." });
        }

        if (await db.Products.AnyAsync(p => p.Id != currentId && p.Slug == slug))
        {
            return Conflict(new { message = "Proizvod sa ovim slugom već postoji." });
        }

        if (await db.Products.AnyAsync(p => p.Id != currentId && p.Sku == sku))
        {
            return Conflict(new { message = "Proizvod sa ovim SKU već postoji." });
        }

        return null;
    }

    /// Pretvara poslane vrijednosti u redove tabele, uz provjeru da pripadaju
    /// atributima izabrane kategorije i da odgovaraju tipu.
    private async Task<(List<ProductSpecValue> Values, ActionResult? Error)> BuildSpecValuesAsync(
        int categoryId,
        List<ProductSpecValueRequest> requested)
    {
        var definitions = await db.SpecificationDefinitions
            .Where(d => d.CategoryId == categoryId)
            .ToListAsync();

        var values = new List<ProductSpecValue>();

        foreach (var item in requested)
        {
            var definition = definitions.FirstOrDefault(d => d.Id == item.DefinitionId);

            if (definition is null)
            {
                return (values, BadRequest(new
                {
                    message = "Poslan je atribut koji ne pripada izabranoj kategoriji."
                }));
            }

            var value = new ProductSpecValue { DefinitionId = definition.Id };

            switch (definition.DataType)
            {
                case SpecDataType.NUMBER:
                    value.ValueNumber = item.ValueNumber;
                    break;

                case SpecDataType.BOOLEAN:
                    value.ValueBoolean = item.ValueBoolean;
                    break;

                case SpecDataType.ENUM:
                    var option = item.ValueText?.Trim();

                    if (!string.IsNullOrEmpty(option) &&
                        !SpecOptions.Parse(definition.Options).Contains(option))
                    {
                        return (values, BadRequest(new
                        {
                            message = $"„{option}“ nije dozvoljena vrijednost za atribut „{definition.Name}“."
                        }));
                    }

                    value.ValueText = string.IsNullOrEmpty(option) ? null : option;
                    break;

                default:
                    value.ValueText = Clean(item.ValueText);
                    break;
            }

            if (IsEmpty(value))
            {
                continue; // prazna vrijednost se ne upisuje
            }

            values.Add(value);
        }

        // Obavezni atributi moraju imati vrijednost
        var missing = definitions
            .Where(d => d.IsRequired && values.All(v => v.DefinitionId != d.Id))
            .Select(d => d.Name)
            .ToList();

        if (missing.Count > 0)
        {
            return (values, BadRequest(new
            {
                message = $"Obavezne specifikacije nisu popunjene: {string.Join(", ", missing)}."
            }));
        }

        return (values, null);
    }

    /// Postojeće vrijednosti se mijenjaju u mjestu, suvišne brišu, nove dodaju.
    /// Tako se izbjegava brisanje i ponovni upis istog para (proizvod, atribut),
    /// koji bi pao na jedinstvenom indeksu. Vrijednosti atributa koji ne pripadaju
    /// novoj kategoriji nestaju same, jer ih nema u novoj listi.
    private void MergeSpecValues(Product product, List<ProductSpecValue> incoming)
    {
        foreach (var value in incoming)
        {
            var existing = product.SpecValues.FirstOrDefault(v => v.DefinitionId == value.DefinitionId);

            if (existing is null)
            {
                product.SpecValues.Add(value);
                continue;
            }

            existing.ValueNumber = value.ValueNumber;
            existing.ValueText = value.ValueText;
            existing.ValueBoolean = value.ValueBoolean;
        }

        var removed = product.SpecValues
            .Where(v => incoming.All(i => i.DefinitionId != v.DefinitionId))
            .ToList();

        db.ProductSpecValues.RemoveRange(removed);
    }

    private static bool IsEmpty(ProductSpecValue value) =>
        value.ValueNumber is null && value.ValueBoolean is null && string.IsNullOrEmpty(value.ValueText);

    private static string BuildSlug(string? requested, string name) =>
        string.IsNullOrWhiteSpace(requested) ? name.ToSlug() : requested.Trim().ToSlug();

    private static string? Clean(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
