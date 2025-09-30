# AV2 API Migration Notes

## Project Structure

This C# Web API project is structured to replace the Classic ASP endpoints with modern .NET 6+ APIs.

### Architecture

- **Controllers**: Handle HTTP requests and responses
- **Services**: Contains business logic
- **Data**: Repository pattern for database access
- **Models**: Data transfer objects and entities
- **Helpers**: Utility classes

## Migrated Endpoints

### 1. Ratesheets Campaigns
- **Original**: `/api/ratesheets-campaigns.asp`
- **New**: `/api/campaigns/ratesheets`
- **Method**: GET
- **Response**: JSON object with array of campaign codes

## Running the Application

1. Restore packages: `dotnet restore`
2. Build: `dotnet build`
3. Run: `dotnet run`
4. Access Swagger UI: `https://localhost:5001/swagger`

## Database Connection

The connection string is stored in `appsettings.json`. For production, consider:
- Using secrets management
- Implementing connection pooling
- Adding retry policies

## Next Steps for Migration

1. **Contact Search** (`/api/contact-search.asp`)
2. **Directory List APIs** (v2-v5)
3. **Ratesheet Data** (`/api/ratesheet-data.asp`)
4. **Team Sales** endpoints

## Security Considerations

- Add authentication/authorization
- Implement rate limiting
- Use HTTPS in production
- Sanitize all inputs
- Add comprehensive logging

## Testing

Consider adding:
- Unit tests for services and repositories
- Integration tests for controllers
- Load testing for performance validation