using Aula.Api.Features.Auth.Login;
using Aula.Api.Shared.Auth;

namespace Aula.UnitTests.Auth.Login;

public sealed class CredentialRulesTests
{
    private static readonly Credential Ana = new(7, Role.Student, Passwords.Hash("correct horse"));

    [Fact]
    public void Right_password_authenticates_the_account_with_its_role()
    {
        var outcome = CredentialRules.Verify(Ana, "correct horse");

        var authenticated = Assert.IsType<LoginOutcome.Authenticated>(outcome);
        Assert.Equal(7, authenticated.AccountId);
        Assert.Equal(Role.Student, authenticated.Role);
    }

    [Theory]
    [InlineData("wrong horse")]
    [InlineData("Correct horse")]
    [InlineData("")]
    public void Wrong_password_is_rejected(string password)
    {
        var outcome = CredentialRules.Verify(Ana, password);

        Assert.IsType<LoginOutcome.InvalidCredentials>(outcome);
    }

    [Fact]
    public void Unknown_email_is_rejected_like_a_wrong_password()
    {
        var outcome = CredentialRules.Verify(null, "correct horse");

        Assert.IsType<LoginOutcome.InvalidCredentials>(outcome);
    }

    [Fact]
    public void Overlong_password_is_refused_even_if_it_matches()
    {
        var password = new string('a', CredentialRules.MaxPasswordLength + 1);

        var outcome = CredentialRules.Verify(
            new(7, Role.Admin, Passwords.Hash(password)),
            password
        );

        Assert.IsType<LoginOutcome.InvalidCredentials>(outcome);
    }

    [Fact]
    public void Email_is_normalized_for_lookup()
    {
        Assert.Equal("ana@aula.test", CredentialRules.NormalizeEmail("  Ana@Aula.TEST "));
    }

    [Fact]
    public void Hashes_are_salted()
    {
        Assert.NotEqual(Passwords.Hash("same"), Passwords.Hash("same"));
    }
}
