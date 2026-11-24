using NetSpec.Api.Entities;

namespace NetSpec.Api.Dtos.Catalog;

public record ManufacturerResponse(
    int Id,
    string Name,
    string Slug,
    string? LogoPath,
    string? Website,
    string? Description)
{
    public static ManufacturerResponse From(Manufacturer manufacturer) => new(
        manufacturer.Id,
        manufacturer.Name,
        manufacturer.Slug,
        manufacturer.LogoPath,
        manufacturer.Website,
        manufacturer.Description);
}
