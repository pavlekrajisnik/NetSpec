namespace NetSpec.Api.Entities;

/// Stavka korpe (K-10). Kupci nemaju nalog, pa korpa ne pripada korisniku,
/// nego anonimnom ključu (GUID) koji pregledač napravi i šalje u zaglavlju X-Cart-Token.
/// Cijena se namjerno NE čuva: korpa uvijek prikazuje trenutnu cijenu proizvoda,
/// a cijena se "zamrzava" tek u stavci narudžbe (BR-14).
public class CartItem : ITimestamped
{
    public int Id { get; set; }

    /// Ključ korpe iz pregledača (GUID kao tekst, 36 znakova).
    public string CartToken { get; set; } = string.Empty;

    public int ProductId { get; set; }
    public Product? Product { get; set; }

    /// Količina 1–10 (CartPricing.MaxQuantity).
    public int Quantity { get; set; }

    public DateTime CreatedAt { get; set; }

    /// Po ovome se kasnije mogu čistiti napuštene korpe.
    public DateTime UpdatedAt { get; set; }
}
