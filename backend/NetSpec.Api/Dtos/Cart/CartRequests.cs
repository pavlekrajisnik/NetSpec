using System.ComponentModel.DataAnnotations;

namespace NetSpec.Api.Dtos.Cart;

/// Dodavanje proizvoda u korpu; ako je već u korpi, količina se sabira.
public class AddCartItemRequest
{
    [Range(1, int.MaxValue, ErrorMessage = "Proizvod je obavezan.")]
    public int ProductId { get; set; }

    [Range(1, 10, ErrorMessage = "Količina mora biti između 1 i 10.")]
    public int Quantity { get; set; } = 1;
}

/// Postavljanje tačne količine stavke koja je već u korpi.
public class UpdateCartItemRequest
{
    [Range(1, 10, ErrorMessage = "Količina mora biti između 1 i 10.")]
    public int Quantity { get; set; }
}
