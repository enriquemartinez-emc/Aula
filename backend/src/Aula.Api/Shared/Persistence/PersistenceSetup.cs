namespace Aula.Api.Shared.Persistence;

public static class PersistenceSetup
{
    public static WebApplicationBuilder AddPersistence(this WebApplicationBuilder builder)
    {
        // "aula" is the connection string name Aspire and compose.yaml provide. Retries are off because
        // they forbid queries inside a hand-opened transaction, which the enrollment writes need.
        builder.AddNpgsqlDbContext<AppDbContext>("aula", settings => settings.DisableRetry = true);

        return builder;
    }

    /// <summary>
    /// Migrates and seeds at startup. Development always does; anywhere else has to ask with
    /// <c>Database:SeedDemoData</c>, because seeding creates an account with a public password.
    /// </summary>
    public static async Task PrepareDatabaseAsync(this WebApplication app)
    {
        if (
            app.Environment.IsDevelopment()
            || app.Configuration.GetValue<bool>("Database:SeedDemoData")
        )
        {
            await app.InitializeDatabaseAsync();
        }
    }
}
