namespace NetSpec.Api.Entities;

/// Status proizvoda (A-02 / A-06).
public enum ProductStatus
{
    /// Na stanju, može se kupiti.
    ACTIVE,

    /// Vidi se u katalogu, ali se ne može kupiti.
    UNAVAILABLE,

    /// Uklonjen iz prodavnice; ostaje u istoriji narudžbi.
    ARCHIVED
}
