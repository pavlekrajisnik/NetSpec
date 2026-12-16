using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetSpec.Api.Data;
using NetSpec.Api.Dtos.Cart;
using NetSpec.Api.Entities;
using NetSpec.Api.Services;

namespace NetSpec.Api.Controllers;

/// Korpa (K-10). Kupci kupuju bez naloga, pa je korpa vezana za anonimni ključ
/// koji pregledač šalje u zaglavlju X-Cart-Token. Ključ je nasumičan GUID,
/// pa se tuđa korpa ne može pogoditi.
/// Svaka akcija vraća cijelu korpu sa obračunom, da frontend ne mora ništa da računa.
[ApiController]
[Route("api/cart")]
[AllowAnonymous]
public class CartController(AppDbContext db) : ControllerBase
{
    public const string CartTokenHeader = "X-Cart-Token";

    [HttpGet]
    public async Task<ActionResult<CartResponse>> GetCart()
    {
        var cartToken = ReadCartToken();
        if (cartToken is null)
        {
            return MissingToken();
        }

        return await LoadCartAsync(cartToken);
    }

    /// Dodaje proizvod; ako je već u korpi, količine se sabiraju (najviše 10).
    [HttpPost("items")]
    public async Task<ActionResult<CartResponse>> AddItem(AddCartItemRequest request)
    {
        var cartToken = ReadCartToken();
        if (cartToken is null)
        {
            return MissingToken();
        }

        var product = await db.Products.FindAsync(request.ProductId);

        // Arhiviran proizvod za kupca ne postoji (BR-05)
        if (product is null || product.Status == ProductStatus.ARCHIVED)
        {
            return NotFound(new { message = "Proizvod ne postoji." });
        }

        // Kupuje se samo ACTIVE proizvod (BR-06)
        if (product.Status != ProductStatus.ACTIVE)
        {
            return BadRequest(new { message = "Proizvod trenutno nije dostupan." });
        }

        var item = await db.CartItems.FirstOrDefaultAsync(
            cartItem => cartItem.CartToken == cartToken && cartItem.ProductId == product.Id);

        var newQuantity = (item?.Quantity ?? 0) + request.Quantity;
        if (newQuantity > CartPricing.MaxQuantity)
        {
            return BadRequest(new
            {
                message = $"Najviše {CartPricing.MaxQuantity} komada istog proizvoda. " +
                          $"U korpi već imate {item?.Quantity ?? 0}."
            });
        }

        if (item is null)
        {
            db.CartItems.Add(new CartItem
            {
                CartToken = cartToken,
                ProductId = product.Id,
                Quantity = newQuantity
            });
        }
        else
        {
            item.Quantity = newQuantity;
        }

        await db.SaveChangesAsync();

        return await LoadCartAsync(cartToken);
    }

    /// Postavlja tačnu količinu stavke (1–10).
    [HttpPut("items/{productId:int}")]
    public async Task<ActionResult<CartResponse>> UpdateItem(int productId, UpdateCartItemRequest request)
    {
        var cartToken = ReadCartToken();
        if (cartToken is null)
        {
            return MissingToken();
        }

        var item = await db.CartItems
            .Include(cartItem => cartItem.Product)
            .FirstOrDefaultAsync(cartItem => cartItem.CartToken == cartToken && cartItem.ProductId == productId);

        if (item is null)
        {
            return NotFound(new { message = "Proizvod nije u korpi." });
        }

        // Nedostupan proizvod se može samo ukloniti, ne i naručiti u većoj količini
        if (item.Product!.Status != ProductStatus.ACTIVE)
        {
            return BadRequest(new { message = "Proizvod trenutno nije dostupan. Možete ga ukloniti iz korpe." });
        }

        item.Quantity = request.Quantity;
        await db.SaveChangesAsync();

        return await LoadCartAsync(cartToken);
    }

    [HttpDelete("items/{productId:int}")]
    public async Task<ActionResult<CartResponse>> RemoveItem(int productId)
    {
        var cartToken = ReadCartToken();
        if (cartToken is null)
        {
            return MissingToken();
        }

        // ExecuteDeleteAsync briše direktno u bazi (jedan DELETE), bez učitavanja stavke
        var deleted = await db.CartItems
            .Where(cartItem => cartItem.CartToken == cartToken && cartItem.ProductId == productId)
            .ExecuteDeleteAsync();

        if (deleted == 0)
        {
            return NotFound(new { message = "Proizvod nije u korpi." });
        }

        return await LoadCartAsync(cartToken);
    }

    /// Pražnjenje cijele korpe.
    [HttpDelete]
    public async Task<ActionResult<CartResponse>> Clear()
    {
        var cartToken = ReadCartToken();
        if (cartToken is null)
        {
            return MissingToken();
        }

        await db.CartItems
            .Where(cartItem => cartItem.CartToken == cartToken)
            .ExecuteDeleteAsync();

        return CartResponse.From([]);
    }

    // ----- pomoćne metode -----

    /// Ključ korpe iz zaglavlja; prihvata se samo ispravan GUID, u jednom obliku.
    private string? ReadCartToken()
    {
        var raw = Request.Headers[CartTokenHeader].ToString();
        return Guid.TryParse(raw, out var token) ? token.ToString("D") : null;
    }

    private BadRequestObjectResult MissingToken() =>
        BadRequest(new { message = $"Nedostaje ili nije ispravan ključ korpe ({CartTokenHeader})." });

    /// Korpa sa svim podacima koje prikaz traži (slika, proizvođač, ključne specifikacije).
    /// AsNoTracking: samo čitamo, pa EF ne mora pratiti promjene nad ovim objektima.
    private async Task<CartResponse> LoadCartAsync(string cartToken)
    {
        var items = await db.CartItems
            .AsNoTracking()
            .Where(cartItem => cartItem.CartToken == cartToken)
            .Include(cartItem => cartItem.Product!).ThenInclude(product => product.Manufacturer)
            .Include(cartItem => cartItem.Product!).ThenInclude(product => product.Category)
            .Include(cartItem => cartItem.Product!).ThenInclude(product => product.Images)
            .Include(cartItem => cartItem.Product!).ThenInclude(product => product.SpecValues)
                .ThenInclude(value => value.Definition)
            .OrderBy(cartItem => cartItem.Id)
            .AsSplitQuery()
            .ToListAsync();

        return CartResponse.From(items);
    }
}
