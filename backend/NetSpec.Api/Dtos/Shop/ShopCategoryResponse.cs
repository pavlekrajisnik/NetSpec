using NetSpec.Api.Entities;

namespace NetSpec.Api.Dtos.Shop;

/// Kategorija kako je vidi kupac: bez vremena izmjene i ostalih admin podataka.
public record ShopCategoryResponse(
    int Id,
    string Name,
    string Slug,
    string? Description,
    string? Icon,
    int SortOrder,
    int ProductCount)
{
    public static ShopCategoryResponse From(Category category, int productCount) => new(
        category.Id,
        category.Name,
        category.Slug,
        category.Description,
        category.Icon,
        category.SortOrder,
        productCount);
}
