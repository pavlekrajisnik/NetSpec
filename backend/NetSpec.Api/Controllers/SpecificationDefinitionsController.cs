using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetSpec.Api.Data;
using NetSpec.Api.Dtos.Catalog;
using NetSpec.Api.Entities;

namespace NetSpec.Api.Controllers;

/// Tehnički atributi uvijek pripadaju kategoriji, pa je i adresa ugniježdena:
/// /api/categories/{categoryId}/attributes
[ApiController]
[Route("api/categories/{categoryId:int}/attributes")]
[Authorize(Roles = "ADMIN")]
public class SpecificationDefinitionsController(AppDbContext db) : ControllerBase
{
    /// Najviše toliko atributa po kategoriji smije biti označeno kao ključno (A-05).
    private const int MaxKeyAttributes = 3;

    [AllowAnonymous]
    [HttpGet]
    public async Task<ActionResult<List<SpecificationDefinitionResponse>>> GetAll(int categoryId)
    {
        if (!await db.Categories.AnyAsync(c => c.Id == categoryId))
        {
            return NotFound(new { message = "Kategorija ne postoji." });
        }

        var definitions = await db.SpecificationDefinitions
            .Where(d => d.CategoryId == categoryId)
            .OrderBy(d => d.SortOrder)
            .ThenBy(d => d.Name)
            .ToListAsync();

        return definitions.Select(SpecificationDefinitionResponse.From).ToList();
    }

    [AllowAnonymous]
    [HttpGet("{id:int}")]
    public async Task<ActionResult<SpecificationDefinitionResponse>> GetById(int categoryId, int id)
    {
        var definition = await FindAsync(categoryId, id);

        return definition is null ? NotFound() : SpecificationDefinitionResponse.From(definition);
    }

    [HttpPost]
    public async Task<ActionResult<SpecificationDefinitionResponse>> Create(
        int categoryId,
        SpecificationDefinitionRequest request)
    {
        if (!await db.Categories.AnyAsync(c => c.Id == categoryId))
        {
            return NotFound(new { message = "Kategorija ne postoji." });
        }

        var dataType = Enum.Parse<SpecDataType>(request.DataType);
        var code = request.Code.Trim().ToLowerInvariant();

        var problem = await ValidateAsync(categoryId, null, request, dataType, code);
        if (problem is not null)
        {
            return problem;
        }

        var definition = new SpecificationDefinition
        {
            CategoryId = categoryId,
            Name = request.Name.Trim(),
            Code = code,
            DataType = dataType,
            Unit = Clean(request.Unit),
            Options = dataType == SpecDataType.ENUM ? SpecOptions.Serialize(request.Options) : null,
            GroupName = Clean(request.GroupName),
            IsRequired = request.IsRequired,
            IsFilterable = request.IsFilterable,
            IsComparable = request.IsComparable,
            IsKey = request.IsKey,
            SortOrder = request.SortOrder
        };

        db.SpecificationDefinitions.Add(definition);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { categoryId, id = definition.Id },
            SpecificationDefinitionResponse.From(definition));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<SpecificationDefinitionResponse>> Update(
        int categoryId,
        int id,
        SpecificationDefinitionRequest request)
    {
        var definition = await FindAsync(categoryId, id);
        if (definition is null)
        {
            return NotFound();
        }

        var dataType = Enum.Parse<SpecDataType>(request.DataType);
        var code = request.Code.Trim().ToLowerInvariant();

        var problem = await ValidateAsync(categoryId, id, request, dataType, code);
        if (problem is not null)
        {
            return problem;
        }

        definition.Name = request.Name.Trim();
        definition.Code = code;
        definition.DataType = dataType;
        definition.Unit = Clean(request.Unit);
        definition.Options = dataType == SpecDataType.ENUM ? SpecOptions.Serialize(request.Options) : null;
        definition.GroupName = Clean(request.GroupName);
        definition.IsRequired = request.IsRequired;
        definition.IsFilterable = request.IsFilterable;
        definition.IsComparable = request.IsComparable;
        definition.IsKey = request.IsKey;
        definition.SortOrder = request.SortOrder;

        await db.SaveChangesAsync();

        return SpecificationDefinitionResponse.From(definition);
    }

    // Kasnije, uz proizvode: brisanje traži potvrdu sa brojem proizvoda koji imaju vrijednost
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int categoryId, int id)
    {
        var definition = await FindAsync(categoryId, id);
        if (definition is null)
        {
            return NotFound();
        }

        db.SpecificationDefinitions.Remove(definition);
        await db.SaveChangesAsync();

        return NoContent();
    }

    /// Pravila koja ne mogu stati u atribute DTO-a, jer zavise od drugih polja ili od baze.
    private async Task<ActionResult?> ValidateAsync(
        int categoryId,
        int? currentId,
        SpecificationDefinitionRequest request,
        SpecDataType dataType,
        string code)
    {
        // Kod je jedinstven unutar kategorije
        var codeTaken = await db.SpecificationDefinitions
            .AnyAsync(d => d.CategoryId == categoryId && d.Code == code && d.Id != currentId);

        if (codeTaken)
        {
            return Conflict(new { message = $"Atribut sa kodom \"{code}\" već postoji u ovoj kategoriji." });
        }

        // ENUM mora imati bar dvije opcije
        if (dataType == SpecDataType.ENUM && SpecOptions.Serialize(request.Options) is null)
        {
            return BadRequest(new { message = "Za tip ENUM morate unijeti dozvoljene vrijednosti." });
        }

        // Tekst se ne može filtrirati brojem ni prekidačem, pa filter nema smisla
        if (request.IsFilterable && dataType == SpecDataType.TEXT)
        {
            return BadRequest(new { message = "Atribut tipa TEXT ne može biti filter u katalogu." });
        }

        // Najviše tri ključna atributa po kategoriji
        if (request.IsKey)
        {
            var keyCount = await db.SpecificationDefinitions
                .CountAsync(d => d.CategoryId == categoryId && d.IsKey && d.Id != currentId);

            if (keyCount >= MaxKeyAttributes)
            {
                return BadRequest(new
                {
                    message = $"Kategorija može imati najviše {MaxKeyAttributes} ključna atributa."
                });
            }
        }

        return null;
    }

    private async Task<SpecificationDefinition?> FindAsync(int categoryId, int id) =>
        await db.SpecificationDefinitions
            .FirstOrDefaultAsync(d => d.Id == id && d.CategoryId == categoryId);

    private static string? Clean(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
