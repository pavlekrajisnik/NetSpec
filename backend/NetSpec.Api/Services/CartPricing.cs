namespace NetSpec.Api.Services;

/// Pravila obračuna korpe (K-10) na jednom mjestu.
/// Koristiće ih i checkout (K-11), da korpa i narudžba uvijek računaju isto.
public static class CartPricing
{
    /// Najviše komada istog proizvoda u korpi.
    public const int MaxQuantity = 10;

    public const decimal ShippingCost = 5.00m;
    public const decimal FreeShippingThreshold = 100.00m;

    /// Prazna korpa nema dostavu; od 100 € dostava je besplatna.
    public static decimal Shipping(decimal subtotal) =>
        subtotal <= 0 || subtotal >= FreeShippingThreshold ? 0 : ShippingCost;
}
