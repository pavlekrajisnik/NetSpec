using System.Text;

namespace NetSpec.Api.Extensions;

public static class SlugExtensions
{
    // Naša slova koja .NET normalizacija ne razdvaja na slovo + znak
    private static readonly Dictionary<char, string> SpecialLetters = new()
    {
        ['đ'] = "dj",
        ['Đ'] = "dj",
        ['ß'] = "ss",
    };

    /// Pretvara naziv u slug za adresu: "Access pointi" → "access-pointi", "Švicevi" → "svicevi".
    public static string ToSlug(this string value)
    {
        var builder = new StringBuilder();

        // FormD razdvaja slovo i kvačicu ("č" → "c" + znak), pa kvačice preskačemo
        foreach (var character in value.Trim().ToLowerInvariant().Normalize(NormalizationForm.FormD))
        {
            if (SpecialLetters.TryGetValue(character, out var replacement))
            {
                builder.Append(replacement);
            }
            else if (char.IsLetterOrDigit(character))
            {
                builder.Append(character);
            }
            else if (char.IsWhiteSpace(character) || character is '-' or '_' or '/')
            {
                builder.Append('-');
            }
            // sve ostalo (kvačice, zagrade, tačke...) se izbacuje
        }

        // Više crtica zaredom svedi na jednu i skini ih sa krajeva
        var slug = string.Join('-', builder.ToString().Split('-', StringSplitOptions.RemoveEmptyEntries));

        return slug;
    }
}
