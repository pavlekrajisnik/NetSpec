using NetSpec.Api.Entities;

namespace NetSpec.Api.Dtos.Auth;

public record UserResponse(
    int Id,
    string FirstName,
    string LastName,
    string Email,
    string? Phone,
    string Role)
{
    public static UserResponse From(User user) => new(
        user.Id,
        user.FirstName,
        user.LastName,
        user.Email,
        user.Phone,
        user.Role.ToString());
}
