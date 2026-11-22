namespace NetSpec.Api.Entities;

/// Entiteti koji sami vode CreatedAt i UpdatedAt (postavlja ih AppDbContext.SaveChangesAsync).
public interface ITimestamped
{
    DateTime CreatedAt { get; set; }
    DateTime UpdatedAt { get; set; }
}
