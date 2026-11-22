using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetSpec.Api.Data;
using NetSpec.Api.Dtos.Catalog;
using NetSpec.Api.Entities;
using NetSpec.Api.Extensions;

namespace NetSpec.Api.Controllers;

[ApiController]
[Route("api/categories")]
[Authorize(Roles = "ADMIN")] // podrazumijevano samo admin; čitanje je otvoreno (vidi AllowAnonymous)
public class CategoriesController(AppDbContext db) : ControllerBase
{
    // Spisak kategorija – koristi ga i prodavnica, zato je javno
    [AllowAnonymous]
    [HttpGet]
    public async Task<ActionResult<List<CategoryResponse>>> GetAll()
    {
        // Prvo dohvatimo redove iz baze, pa ih tek onda pretvaramo u DTO.
        // CategoryResponse.From je naš C# kod i ne može se prevesti u SQL.
        var categories = await db.Categories
            .OrderBy(c => c.SortOrder)
            .ThenBy(c => c.Name)
            .ToListAsync();

        return categories.Select(CategoryResponse.From).ToList();
    }

    [AllowAnonymous]
    [HttpGet("{id:int}")]
    public async Task<ActionResult<CategoryResponse>> GetById(int id)
    {
        var category = await db.Categories.FindAsync(id);

        return category is null ? NotFound() : CategoryResponse.From(category);
    }

    // A-03: kreiranje kategorije
    [HttpPost]
    public async Task<ActionResult<CategoryResponse>> Create(CategoryRequest request)
    {
        var name = request.Name.Trim();
        var slug = BuildSlug(request.Slug, name);

        if (slug.Length == 0)
        {
            return BadRequest(new { message = "Slug se ne može napraviti od ovog naziva. Unesite ga ručno." });
        }

        if (await db.Categories.AnyAsync(c => c.Name == name || c.Slug == slug))
        {
            return Conflict(new { message = "Kategorija sa ovim nazivom ili slugom već postoji." });
        }

        var category = new Category
        {
            Name = name,
            Slug = slug,
            Description = Clean(request.Description),
            Icon = Clean(request.Icon),
            SortOrder = request.SortOrder
        };

        db.Categories.Add(category);
        await db.SaveChangesAsync();

        // 201 Created + adresa nove kategorije u Location zaglavlju
        return CreatedAtAction(nameof(GetById), new { id = category.Id }, CategoryResponse.From(category));
    }

    // A-03: izmjena kategorije
    [HttpPut("{id:int}")]
    public async Task<ActionResult<CategoryResponse>> Update(int id, CategoryRequest request)
    {
        var category = await db.Categories.FindAsync(id);
        if (category is null)
        {
            return NotFound();
        }

        var name = request.Name.Trim();
        var slug = BuildSlug(request.Slug, name);

        if (slug.Length == 0)
        {
            return BadRequest(new { message = "Slug se ne može napraviti od ovog naziva. Unesite ga ručno." });
        }

        // Isti naziv ili slug smije imati samo ova kategorija
        if (await db.Categories.AnyAsync(c => c.Id != id && (c.Name == name || c.Slug == slug)))
        {
            return Conflict(new { message = "Kategorija sa ovim nazivom ili slugom već postoji." });
        }

        category.Name = name;
        category.Slug = slug;
        category.Description = Clean(request.Description);
        category.Icon = Clean(request.Icon);
        category.SortOrder = request.SortOrder;

        await db.SaveChangesAsync();

        return CategoryResponse.From(category);
    }

    // A-03: brisanje; kasnije se dodaje provjera da kategorija nema proizvoda
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var category = await db.Categories.FindAsync(id);
        if (category is null)
        {
            return NotFound();
        }

        db.Categories.Remove(category);
        await db.SaveChangesAsync();

        return NoContent();
    }

    // Slug je ili onaj koji je admin unio, ili napravljen od naziva
    private static string BuildSlug(string? requested, string name) =>
        string.IsNullOrWhiteSpace(requested) ? name.ToSlug() : requested.Trim().ToSlug();

    private static string? Clean(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
