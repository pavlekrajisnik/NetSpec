using Microsoft.EntityFrameworkCore;
using NetSpec.Api.Entities;

namespace NetSpec.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Manufacturer> Manufacturers => Set<Manufacturer>();
    public DbSet<SpecificationDefinition> SpecificationDefinitions => Set<SpecificationDefinition>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductSpecValue> ProductSpecValues => Set<ProductSpecValue>();
    public DbSet<ProductImage> ProductImages => Set<ProductImage>();
    public DbSet<CartItem> CartItems => Set<CartItem>();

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

        modelBuilder.Entity<Category>(category =>
        {
            category.Property(c => c.Name).HasMaxLength(100);
            category.Property(c => c.Slug).HasMaxLength(120);
            category.Property(c => c.Icon).HasMaxLength(50);

            category.HasIndex(c => c.Name).IsUnique();
            category.HasIndex(c => c.Slug).IsUnique();
        });

        modelBuilder.Entity<Manufacturer>(manufacturer =>
        {
            manufacturer.Property(m => m.Name).HasMaxLength(100);
            manufacturer.Property(m => m.Slug).HasMaxLength(120);
            manufacturer.Property(m => m.LogoPath).HasMaxLength(255);
            manufacturer.Property(m => m.Website).HasMaxLength(255);

            manufacturer.HasIndex(m => m.Name).IsUnique();
            manufacturer.HasIndex(m => m.Slug).IsUnique();
        });

        modelBuilder.Entity<SpecificationDefinition>(definition =>
        {
            definition.Property(d => d.Name).HasMaxLength(100);
            definition.Property(d => d.Code).HasMaxLength(50);
            definition.Property(d => d.Unit).HasMaxLength(20);
            definition.Property(d => d.GroupName).HasMaxLength(50);
            definition.Property(d => d.DataType).HasConversion<string>().HasMaxLength(10);

            // Kod je jedinstven unutar kategorije (ruter i svič smiju imati isti kod)
            definition.HasIndex(d => new { d.CategoryId, d.Code }).IsUnique();

            // Brisanjem kategorije brišu se i njene definicije atributa
            definition.HasOne(d => d.Category)
                .WithMany()
                .HasForeignKey(d => d.CategoryId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Product>(product =>
        {
            product.Property(p => p.Name).HasMaxLength(150);
            product.Property(p => p.Slug).HasMaxLength(170);
            product.Property(p => p.Sku).HasMaxLength(50);
            product.Property(p => p.ShortDescription).HasMaxLength(300);
            product.Property(p => p.Price).HasPrecision(10, 2);
            product.Property(p => p.Status).HasConversion<string>().HasMaxLength(15);

            product.HasIndex(p => p.Slug).IsUnique();
            product.HasIndex(p => p.Sku).IsUnique();

            // Kategorija i proizvođač se ne smiju obrisati dok imaju proizvode
            product.HasOne(p => p.Category)
                .WithMany()
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            product.HasOne(p => p.Manufacturer)
                .WithMany()
                .HasForeignKey(p => p.ManufacturerId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<ProductSpecValue>(value =>
        {
            value.Property(v => v.ValueNumber).HasPrecision(12, 3);
            value.Property(v => v.ValueText).HasMaxLength(255);

            // Jedan proizvod ima najviše jednu vrijednost po atributu
            value.HasIndex(v => new { v.ProductId, v.DefinitionId }).IsUnique();

            value.HasOne(v => v.Product)
                .WithMany(p => p.SpecValues)
                .HasForeignKey(v => v.ProductId)
                .OnDelete(DeleteBehavior.Cascade);

            value.HasOne(v => v.Definition)
                .WithMany()
                .HasForeignKey(v => v.DefinitionId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<ProductImage>(image =>
        {
            image.Property(i => i.FilePath).HasMaxLength(255);
            image.Property(i => i.AltText).HasMaxLength(150);

            // Brza pretraga slika jednog proizvoda, poređanih za galeriju
            image.HasIndex(i => new { i.ProductId, i.SortOrder });

            // Brisanjem proizvoda brišu se i redovi njegovih slika
            image.HasOne(i => i.Product)
                .WithMany(p => p.Images)
                .HasForeignKey(i => i.ProductId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<CartItem>(item =>
        {
            item.Property(i => i.CartToken).HasMaxLength(36);

            // Jedan proizvod je samo jednom u korpi; ponovno dodavanje povećava količinu
            item.HasIndex(i => new { i.CartToken, i.ProductId }).IsUnique();

            item.ToTable(table => table.HasCheckConstraint(
                "CK_CartItems_Quantity", "`Quantity` >= 1"));

            // Brisanjem proizvoda nestaju i njegove stavke u korpama
            item.HasOne(i => i.Product)
                .WithMany()
                .HasForeignKey(i => i.ProductId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;

        foreach (var entry in ChangeTracker.Entries<ITimestamped>())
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
