namespace NetSpec.Api.Dtos.Common;

/// Jedna strana rezultata; koristi se svuda gdje lista može biti duga.
public record PagedResponse<T>(
    List<T> Items,
    int Page,
    int PageSize,
    int TotalItems)
{
    public int TotalPages => PageSize == 0 ? 0 : (int)Math.Ceiling(TotalItems / (double)PageSize);
}
