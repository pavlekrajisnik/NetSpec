using NetSpec.Api.Dtos.Shop;
using NetSpec.Api.Entities;
using NetSpec.Api.Services;

namespace NetSpec.Api.Dtos.Cart;

/// Jedna stavka korpe, sa trenutnim podacima o proizvodu.
public record CartItemResponse(
    int ProductId,
    string Name,
    string Slug,
    string Sku,
    string ManufacturerName,
    string? CategoryIcon,
    string? ImagePath,
    List<ShopSpecChipResponse> KeySpecs,
    string Status,
    bool IsAvailable,
    decimal UnitPrice,
    int Quantity,
    decimal LineTotal)
{
    public static CartItemResponse From(CartItem item)
    {
        var product = item.Product!;

        return new CartItemResponse(
            product.Id,
            product.Name,
            product.Slug,
            product.Sku,
            product.Manufacturer?.Name ?? "",
            product.Category?.Icon,
            ShopSpecFormatter.PrimaryImage(product),
            ShopSpecFormatter.KeyChips(product),
            product.Status.ToString(),
            product.Status == ProductStatus.ACTIVE,
            product.Price,
            item.Quantity,
            product.Price * item.Quantity);
    }
}

/// Cijela korpa sa obračunom. Server računa iznose, frontend ih samo prikazuje.
public record CartResponse(
    List<CartItemResponse> Items,
    int ItemCount,
    decimal Subtotal,
    decimal ShippingCost,
    decimal Total,
    decimal FreeShippingThreshold,
    int MaxQuantity,
    bool HasUnavailableItems)
{
    public static CartResponse From(List<CartItem> cartItems)
    {
        var items = cartItems.Select(CartItemResponse.From).ToList();

        // Nedostupni proizvodi ostaju u korpi radi obavještenja, ali se ne naplaćuju
        var available = items.Where(item => item.IsAvailable).ToList();
        var subtotal = available.Sum(item => item.LineTotal);
        var shipping = CartPricing.Shipping(subtotal);

        return new CartResponse(
            items,
            items.Sum(item => item.Quantity),
            subtotal,
            shipping,
            subtotal + shipping,
            CartPricing.FreeShippingThreshold,
            CartPricing.MaxQuantity,
            available.Count < items.Count);
    }
}
