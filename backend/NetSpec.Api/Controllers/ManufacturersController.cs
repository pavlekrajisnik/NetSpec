using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetSpec.Api.Data;
using NetSpec.Api.Dtos.Catalog;
using NetSpec.Api.Entities;
using NetSpec.Api.Extensions;

namespace NetSpec.Api.Controllers;

[ApiController]
[Route("api/manufacturers")]
[Authorize(Roles = "ADMIN")] // čitanje je otvoreno (vidi AllowAnonymous)
public class ManufacturersController(AppDbContext db) : ControllerBase
{
    // Spisak proizvođača; koristi ga i prodavnica (filter po proizvođaču)
    [AllowAnonymous]
    [HttpGet]
    public async Task<ActionResult<List<ManufacturerResponse>>> GetAll([FromQuery] string? search)
    {
        var query = db.Manufacturers.AsQueryable();

        // Pretraga po nazivu (A-04); filtriramo u bazi, prije ToListAsync
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(m => m.Name.Contains(term));
        }

        var manufacturers = await query.OrderBy(m => m.Name).ToListAsync();

        return manufacturers.Select(ManufacturerResponse.From).ToList();
    }

    [AllowAnonymous]
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ManufacturerResponse>> GetById(int id)
    {
        var manufacturer = await db.Manufacturers.FindAsync(id);

        return manufacturer is null ? NotFound() : ManufacturerResponse.From(manufacturer);
    }

    [HttpPost]
    public async Task<ActionResult<ManufacturerResponse>> Create(ManufacturerRequest request)
    {
        var name = request.Name.Trim();
        var slug = BuildSlug(request.Slug, name);

        if (slug.Length == 0)
        {
            return BadRequest(new { message = "Slug se ne može napraviti od ovog naziva. Unesite ga ručno." });
        }

        if (await db.Manufacturers.AnyAsync(m => m.Name == name || m.Slug == slug))
        {
            return Conflict(new { message = "Proizvođač sa ovim nazivom ili slugom već postoji." });
        }

        var manufacturer = new Manufacturer
        {
            Name = name,
            Slug = slug,
            LogoPath = Clean(request.LogoPath),
            Website = Clean(request.Website),
            Description = Clean(request.Description)
        };

        db.Manufacturers.Add(manufacturer);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = manufacturer.Id },
            ManufacturerResponse.From(manufacturer));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<ManufacturerResponse>> Update(int id, ManufacturerRequest request)
    {
        var manufacturer = await db.Manufacturers.FindAsync(id);
        if (manufacturer is null)
        {
            return NotFound();
        }

        var name = request.Name.Trim();
        var slug = BuildSlug(request.Slug, name);

        if (slug.Length == 0)
        {
            return BadRequest(new { message = "Slug se ne može napraviti od ovog naziva. Unesite ga ručno." });
        }

        if (await db.Manufacturers.AnyAsync(m => m.Id != id && (m.Name == name || m.Slug == slug)))
        {
            return Conflict(new { message = "Proizvođač sa ovim nazivom ili slugom već postoji." });
        }

        manufacturer.Name = name;
        manufacturer.Slug = slug;
        manufacturer.LogoPath = Clean(request.LogoPath);
        manufacturer.Website = Clean(request.Website);
        manufacturer.Description = Clean(request.Description);

        await db.SaveChangesAsync();

        return ManufacturerResponse.From(manufacturer);
    }

    // Kasnije se dodaje provjera da proizvođač nema proizvoda
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var manufacturer = await db.Manufacturers.FindAsync(id);
        if (manufacturer is null)
        {
            return NotFound();
        }

        db.Manufacturers.Remove(manufacturer);
        await db.SaveChangesAsync();

        return NoContent();
    }

    private static string BuildSlug(string? requested, string name) =>
        string.IsNullOrWhiteSpace(requested) ? name.ToSlug() : requested.Trim().ToSlug();

    private static string? Clean(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
