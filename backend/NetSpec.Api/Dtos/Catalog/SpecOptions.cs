using System.Text.Json;

namespace NetSpec.Api.Dtos.Catalog;

/// Opcije ENUM atributa se u bazi čuvaju kao JSON niz (npr. ["Smart","Managed L2"]).
/// Ovdje su dvije metode za pretvaranje teksta iz baze u listu i obrnuto.
public static class SpecOptions
{
    public static List<string> Parse(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            return [];
        }

        try
        {
            return JsonSerializer.Deserialize<List<string>>(json) ?? [];
        }
        catch (JsonException)
        {
            // Neispravan zapis u bazi ne smije srušiti odgovor
            return [];
        }
    }

    public static string? Serialize(List<string>? options)
    {
        var cleaned = (options ?? [])
            .Select(option => option.Trim())
            .Where(option => option.Length > 0)
            .Distinct()
            .ToList();

        return cleaned.Count == 0 ? null : JsonSerializer.Serialize(cleaned);
    }
}
