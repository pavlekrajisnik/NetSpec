namespace NetSpec.Api.Services;

/// Snimanje i brisanje slika na disku (wwwroot/uploads/...).
/// Baza čuva samo putanju, sam fajl živi ovdje.
public class ImageStorage(IWebHostEnvironment environment)
{
    /// Najveća dozvoljena veličina: 2 MB (traženo specifikacijom).
    public const long MaxBytes = 2 * 1024 * 1024;

    /// Dozvoljeni tipovi i nastavak koji im dajemo pri snimanju.
    private static readonly Dictionary<string, string> AllowedTypes = new()
    {
        ["image/jpeg"] = ".jpg",
        ["image/png"] = ".png",
        ["image/webp"] = ".webp"
    };

    public static string AllowedTypesText => "JPG, PNG ili WebP";

    /// Provjerava fajl i snima ga pod jedinstvenim imenom.
    /// Vraća putanju za pregledač, ili tekst greške ako fajl ne zadovoljava pravila.
    public async Task<(string? Path, string? Error)> SaveAsync(
        IFormFile? file,
        string subfolder,
        string namePrefix)
    {
        if (file is null || file.Length == 0)
        {
            return (null, "Fajl nije poslan.");
        }

        if (file.Length > MaxBytes)
        {
            return (null, "Slika je veća od 2 MB.");
        }

        if (!AllowedTypes.TryGetValue(file.ContentType.ToLowerInvariant(), out var extension))
        {
            return (null, $"Dozvoljene su samo slike u formatu {AllowedTypesText}.");
        }

        // Nasumični dio imena sprečava da nova slika pregazi staru istog naziva
        var fileName = $"{namePrefix}-{Guid.NewGuid():N}{extension}";

        var folderOnDisk = Path.Combine(WebRootPath, subfolder);
        Directory.CreateDirectory(folderOnDisk);

        var fullPath = Path.Combine(folderOnDisk, fileName);

        await using var stream = new FileStream(fullPath, FileMode.Create);
        await file.CopyToAsync(stream);

        // U bazu ide putanja kakvu pregledač traži, uvijek sa kosim crtama
        return ($"/{subfolder}/{fileName}".Replace("\\", "/"), null);
    }

    /// Briše fajl sa diska. Ako fajla nema, ne radi ništa.
    public void Delete(string? webPath)
    {
        if (string.IsNullOrWhiteSpace(webPath))
        {
            return;
        }

        var relative = webPath.TrimStart('/').Replace("/", Path.DirectorySeparatorChar.ToString());
        var fullPath = Path.Combine(WebRootPath, relative);

        // Sigurnosna provjera: nikad ne brišemo nešto izvan wwwroot foldera
        if (!Path.GetFullPath(fullPath).StartsWith(Path.GetFullPath(WebRootPath), StringComparison.Ordinal))
        {
            return;
        }

        if (File.Exists(fullPath))
        {
            File.Delete(fullPath);
        }
    }

    private string WebRootPath =>
        environment.WebRootPath ?? Path.Combine(environment.ContentRootPath, "wwwroot");
}
