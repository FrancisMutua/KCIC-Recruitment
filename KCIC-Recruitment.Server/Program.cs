using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Recruitment.Server.Interfaces;
using Recruitment.Server.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new Recruitment.Server.Utilities.LenientBoolConverter());
        options.JsonSerializerOptions.Converters.Add(new Recruitment.Server.Utilities.LenientNullableDateTimeConverter());
    })
    // Say which field was rejected instead of "One or more validation errors occurred."
    .ConfigureApiBehaviorOptions(options => options.InvalidModelStateResponseFactory = context =>
    {
        var failed = context.ModelState.Where(entry => entry.Value?.Errors.Count > 0).ToList();
        // A bad JSON value also marks the whole body ("request") as missing; report only the field.
        if (failed.Any(entry => entry.Key.StartsWith('$'))) failed = failed.Where(entry => entry.Key.StartsWith('$')).ToList();
        var problems = failed
            .Select(entry => $"{entry.Key.TrimStart('$', '.')}: {entry.Value!.Errors[0].ErrorMessage}".Trim(' ', ':'))
            .ToList();
        var message = problems.Count == 0 ? "The request could not be read." : "Could not save: " + string.Join("; ", problems);
        return new Microsoft.AspNetCore.Mvc.BadRequestObjectResult(
            new Recruitment.Server.Models.ApiResponse<object> { Success = false, Message = message });
    });
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Add services
builder.Services.AddScoped<IAuthService, AuthService>();
// Business Central codeunit 70007 "Recruitment" (SOAP, KCIC HR)
builder.Services.AddHttpClient<BusinessCentralSoapClient>();
builder.Services.AddScoped<IRecruitmentService, RecruitmentService>();
builder.Services.Configure<Recruitment.Server.Models.RecruitmentOptions>(builder.Configuration.GetSection("Recruitment"));
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddScoped<IDropDownService, DropDownService>();

// Add JWT configuration
var issuer = builder.Configuration["Jwt:Issuer"];
var audience = builder.Configuration["Jwt:Audience"];
var secretKey = builder.Configuration["Jwt:Key"];

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = issuer,
        ValidAudience = audience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey!)),
        ClockSkew = TimeSpan.Zero
    };
});

builder.Services.AddAuthorization();

var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

//CORS 
app.UseRouting();
app.UseCors(policy =>
    policy.AllowAnyOrigin()
          .AllowAnyMethod()
          .AllowAnyHeader()
);

if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

app.MapFallbackToFile("/index.html");

app.Run();
