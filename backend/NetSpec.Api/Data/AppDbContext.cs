using Microsoft.EntityFrameworkCore;
using NetSpec.Api.Entities;

namespace NetSpec.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(user =>
        {
            user.Property(u => u.FirstName).HasMaxLength(50);
            user.Property(u => u.LastName).HasMaxLength(50);
            user.Property(u => u.Email).HasMaxLength(255);
            user.Property(u => u.PasswordHash).HasMaxLength(255);
            user.Property(u => u.Phone).HasMaxLength(20);

            user.Property(u => u.AddressStreet).HasMaxLength(150);
            user.Property(u => u.AddressCity).HasMaxLength(100);
            user.Property(u => u.AddressPostalCode).HasMaxLength(20);
            user.Property(u => u.AddressCountry).HasMaxLength(100);

            user.Property(u => u.Role).HasConversion<string>().HasMaxLength(10);

            user.HasIndex(u => u.Email).IsUnique();
        });
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;

        foreach (var entry in ChangeTracker.Entries<User>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt = now;
                entry.Entity.UpdatedAt = now;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = now;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}
