using NetSpec.Api.Entities;

namespace NetSpec.Api.Dtos.Account;

public record ProfileResponse(
    int Id,
    string FirstName,
    string LastName,
    string Email,
    string? Phone,
    string? AddressStreet,
    string? AddressCity,
    string? AddressPostalCode,
    string? AddressCountry)
{
    public static ProfileResponse From(User user) => new(
        user.Id,
        user.FirstName,
        user.LastName,
        user.Email,
        user.Phone,
        user.AddressStreet,
        user.AddressCity,
        user.AddressPostalCode,
        user.AddressCountry);
}
