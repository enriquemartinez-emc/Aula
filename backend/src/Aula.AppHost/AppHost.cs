var builder = DistributedApplication.CreateBuilder(args);

var api = builder
    .AddDotnetProject("api", "../Aula.Api/Aula.Api.csproj")
    .WithHttpHealthCheck("/health")
    .WithExternalHttpEndpoints();

var webfrontend = builder
    .AddViteApp("webfrontend", "../../../frontend")
    .WithReference(api)
    .WaitFor(api);

api.PublishWithContainerFiles(webfrontend, "wwwroot");

builder.Build().Run();
