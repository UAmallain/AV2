var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers(options =>
{
    options.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true;
});
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Add CORS - More explicit configuration
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        policy =>
        {
            policy.AllowAnyOrigin()
                   .AllowAnyMethod()
                   .AllowAnyHeader()
                   .WithExposedHeaders("*");
        });
});

// Register services
builder.Services.AddScoped<AV2.API.Services.ICampaignService, AV2.API.Services.CampaignService>();
builder.Services.AddScoped<AV2.API.Data.ICampaignRepository, AV2.API.Data.CampaignRepository>();
builder.Services.AddScoped<AV2.API.Services.IContactService, AV2.API.Services.ContactService>();
builder.Services.AddScoped<AV2.API.Data.IContactRepository, AV2.API.Data.ContactRepository>();
builder.Services.AddScoped<AV2.API.Services.ITeamSalesService, AV2.API.Services.TeamSalesService>();
builder.Services.AddScoped<AV2.API.Data.ITeamSalesRepository, AV2.API.Data.TeamSalesRepository>();
builder.Services.AddScoped<AV2.API.Services.ICreditCardSalesService, AV2.API.Services.CreditCardSalesService>();
builder.Services.AddScoped<AV2.API.Data.ICreditCardSalesRepository, AV2.API.Data.CreditCardSalesRepository>();
builder.Services.AddScoped<AV2.API.Services.ITickerStatsService, AV2.API.Services.TickerStatsService>();
builder.Services.AddScoped<AV2.API.Data.ITickerStatsRepository, AV2.API.Data.TickerStatsRepository>();

var app = builder.Build();

// Configure the HTTP request pipeline.
// IMPORTANT: UseCors must be called before UseAuthorization
app.UseCors("AllowAll");

// Add middleware to handle Private Network Access preflight
app.Use(async (context, next) =>
{
    // Handle Private Network Access preflight
    if (context.Request.Method == "OPTIONS")
    {
        context.Response.Headers.Add("Access-Control-Allow-Private-Network", "true");
    }
    
    // Always add the header for actual requests too
    context.Response.Headers.Add("Access-Control-Allow-Private-Network", "true");
    
    await next();
});

app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "AV2 API V1");
    c.RoutePrefix = "swagger";
});

if (!app.Environment.IsDevelopment())
{
    // Only use HTTPS redirection in production
    app.UseHttpsRedirection();
}

app.UseAuthorization();

app.MapControllers();

app.Run();