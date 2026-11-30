namespace NetSpec.Api.Dtos.Shop;

/// Proizvođač koji stvarno ima proizvode u ovoj kategoriji.
public record ShopFilterManufacturerResponse(int Id, string Name, string Slug, int ProductCount);

/// Jedan filter izveden iz atributa označenog kao "filterable".
/// NUMBER nosi raspon, ENUM nosi dozvoljene vrijednosti, BOOLEAN ni jedno ni drugo.
public record ShopSpecFilterResponse(
    string Code,
    string Name,
    string DataType,
    string? Unit,
    string? GroupName,
    int SortOrder,
    decimal? MinValue,
    decimal? MaxValue,
    List<string> Options);

/// Sve što je stranici kataloga potrebno da nacrta bočni panel filtera.
public record ShopFiltersResponse(
    string CategorySlug,
    string CategoryName,
    int ProductCount,
    decimal MinPrice,
    decimal MaxPrice,
    List<ShopFilterManufacturerResponse> Manufacturers,
    List<ShopSpecFilterResponse> Specs);
