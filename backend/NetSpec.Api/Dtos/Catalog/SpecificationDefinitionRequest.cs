using System.ComponentModel.DataAnnotations;
using NetSpec.Api.Entities;

namespace NetSpec.Api.Dtos.Catalog;

/// Podaci za kreiranje i izmjenu tehničkog atributa kategorije (A-05).
public class SpecificationDefinitionRequest
{
    [Required(ErrorMessage = "Naziv je obavezan.")]
    [MaxLength(100, ErrorMessage = "Naziv može imati najviše 100 karaktera.")]
    public string Name { get; set; } = string.Empty;

    [Required(ErrorMessage = "Kod je obavezan.")]
    [MaxLength(50, ErrorMessage = "Kod može imati najviše 50 karaktera.")]
    [RegularExpression("^[a-z][a-z0-9_]*$",
        ErrorMessage = "Kod može sadržati samo mala slova, cifre i donju crtu, a počinje slovom.")]
    public string Code { get; set; } = string.Empty;

    [Required(ErrorMessage = "Tip podatka je obavezan.")]
    [EnumDataType(typeof(SpecDataType), ErrorMessage = "Tip mora biti NUMBER, TEXT, BOOLEAN ili ENUM.")]
    public string DataType { get; set; } = string.Empty;

    [MaxLength(20, ErrorMessage = "Jedinica može imati najviše 20 karaktera.")]
    public string? Unit { get; set; }

    /// Dozvoljene vrijednosti; obavezne za ENUM, zanemaruju se za ostale tipove.
    public List<string>? Options { get; set; }

    [MaxLength(50, ErrorMessage = "Grupa može imati najviše 50 karaktera.")]
    public string? GroupName { get; set; }

    public bool IsRequired { get; set; }
    public bool IsFilterable { get; set; }
    public bool IsComparable { get; set; }
    public bool IsKey { get; set; }

    [Range(0, 999, ErrorMessage = "Redoslijed mora biti između 0 i 999.")]
    public int SortOrder { get; set; }
}
