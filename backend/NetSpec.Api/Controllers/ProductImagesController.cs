using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetSpec.Api.Data;
using NetSpec.Api.Dtos.Catalog;
using NetSpec.Api.Entities;
using NetSpec.Api.Services;

namespace NetSpec.Api.Controllers;

/// Slike proizvoda: glavna slika i galerija (A-02).
/// Fajl se snima na disk, u bazu ide samo putanja.
[ApiController]
[Route("api/products/{productId:int}/images")]
[Authorize(Roles = "ADMIN")]
public class ProductImagesController(AppDbContext db, ImageStorage storage) : ControllerBase
{
    private const string Subfolder = "uploads/products";

    /// Sve slike jednog proizvoda, glavna prva.
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<List<ProductImageResponse>>> GetAll(int productId)
    {
        if (!await db.Products.AnyAsync(p => p.Id == productId))
        {
            return NotFound();
        }

        var images = await db.ProductImages
            .Where(i => i.ProductId == productId)
            .OrderByDescending(i => i.IsPrimary)
            .ThenBy(i => i.SortOrder)
            .ToListAsync();

        return images.Select(ProductImageResponse.From).ToList();
    }

    /// Postavlja glavnu sliku. Stara glavna slika se briše, jer je glavna uvijek samo jedna.
    [HttpPost("main")]
    public async Task<ActionResult<ProductImageResponse>> UploadMain(
        int productId,
        [FromForm] IFormFile? file,
        [FromForm] string? altText)
    {
        var product = await db.Products.FirstOrDefaultAsync(p => p.Id == productId);
        if (product is null)
        {
            return NotFound();
        }

        var saved = await storage.SaveAsync(file, Subfolder, product.Slug);
        if (saved.Error is not null)
        {
            return BadRequest(new { message = saved.Error });
        }

        var old = await db.ProductImages
            .Where(i => i.ProductId == productId && i.IsPrimary)
            .ToListAsync();

        foreach (var image in old)
        {
            storage.Delete(image.FilePath);
        }

        db.ProductImages.RemoveRange(old);

        var created = new ProductImage
        {
            ProductId = productId,
            FilePath = saved.Path!,
            AltText = Clean(altText) ?? product.Name,
            IsPrimary = true,
            SortOrder = 0,
            CreatedAt = DateTime.UtcNow
        };

        db.ProductImages.Add(created);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAll), new { productId }, ProductImageResponse.From(created));
    }

    /// Dodaje sliku u galeriju, na kraj postojećeg redoslijeda.
    [HttpPost("gallery")]
    public async Task<ActionResult<ProductImageResponse>> UploadToGallery(
        int productId,
        [FromForm] IFormFile? file,
        [FromForm] string? altText)
    {
        var product = await db.Products.FirstOrDefaultAsync(p => p.Id == productId);
        if (product is null)
        {
            return NotFound();
        }

        var saved = await storage.SaveAsync(file, Subfolder, product.Slug);
        if (saved.Error is not null)
        {
            return BadRequest(new { message = saved.Error });
        }

        // Nova slika ide iza posljednje; MaxAsync na praznoj listi vraća null, pa koristimo 0
        var lastOrder = await db.ProductImages
            .Where(i => i.ProductId == productId && !i.IsPrimary)
            .MaxAsync(i => (int?)i.SortOrder) ?? 0;

        var created = new ProductImage
        {
            ProductId = productId,
            FilePath = saved.Path!,
            AltText = Clean(altText) ?? product.Name,
            IsPrimary = false,
            SortOrder = lastOrder + 1,
            CreatedAt = DateTime.UtcNow
        };

        db.ProductImages.Add(created);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAll), new { productId }, ProductImageResponse.From(created));
    }

    /// Briše sliku iz baze i sa diska.
    [HttpDelete("{imageId:int}")]
    public async Task<IActionResult> Delete(int productId, int imageId)
    {
        var image = await db.ProductImages
            .FirstOrDefaultAsync(i => i.Id == imageId && i.ProductId == productId);

        if (image is null)
        {
            return NotFound();
        }

        storage.Delete(image.FilePath);

        db.ProductImages.Remove(image);
        await db.SaveChangesAsync();

        return NoContent();
    }

    private static string? Clean(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
