# AV2 API Migration Status

## Completed Migrations

### 1. Ratesheets Campaigns API
- **Original ASP**: `/api/ratesheets-campaigns.asp`
- **New C# API**: `/api/campaigns/ratesheets`
- **Status**: ✅ Complete
- **Response Format**: `{"campaigns":["ABCL","BCCL",...]}`
- **Frontend Updated**: ✅ ratesheets-updated.js created

### 2. Ratesheet Detail API
- **Original ASP**: `/api/ratesheet-detail.asp?caid={campaignCode}`
- **New C# API**: `/api/campaigns/ratesheets/{campaignCode}`
- **Status**: ✅ Complete
- **Response Format**: 
```json
{
  "campaignCode": "ABCL",
  "items": [
    {
      "description": "Full Page",
      "price": 1234.56,
      "taxLabel": "GST",
      "taxAmount": 61.73,
      "total": 1296.29
    }
  ]
}
```
- **Frontend Updated**: ✅ ratesheets-updated.js created

### 3. Contact Search API
- **Original ASP**: `/api/contact-search.asp`
- **New C# API**: 
  - `/api/contacts/search?q={searchQuery}` - Contact search
  - `/api/contacts/project-search?number={number}&campaign={campaign}&ctype={ctype}` - Project search
- **Status**: ✅ Complete
- **Response Formats**:
  - Contact Search: `{"results":[{"pkCid":"123","mainPhone":"...","company":"...","firstName":"...","lastName":"..."}],"status":"success"}`
  - Project Search: `{"results":[{"listId":"...","disposition":"...","date":"...","totDials":"...","lockStatus":"...","cbDate":"...","tsr":"...","tval":"...","htval":"...","hval":"..."}],"status":"success","campaign":"...","number":"..."}`
- **Frontend Updated**: ✅ contact-search-updated.js created

### 4. Directory Listing API
- **Original ASP**: `/api/dirlist-api-v5.asp`
- **New C# API**: `/api/directory?type={type}&dir={dir}`
- **Status**: ✅ Complete
- **Features Implemented**:
  - Three types supported: T1/tier1, T2/tier2, T4/business
  - T1: Fixed directories (misc, daily)
  - T2: Dynamic subdirectory traversal with "000" exclusion pattern
  - Business: Dynamic subdirectory traversal without exclusions
  - Custom URL encoding for special characters
  - File filtering (excludes Thumbs.db)
  - Configurable base reports path via appsettings.json
- **Response Format**: 
```json
{
  "type": "tier1|tier2|business",
  "directories": [...], // For T1 only
  "subdirectories": [...], // For T2/Business only
  "currentDir": "...", // For T1
  "currentPath": "...", // For T2/Business
  "files": [
    {
      "name": "file.pdf",
      "path": "/tsr/av2/docs/reports/...",
      "size": 12345,
      "modified": "2024-01-01T12:00:00"
    }
  ],
  "error": "..." // If error occurs
}
```

## Remaining ASP Files to Migrate

### Team Sales APIs
- **Files**: 
  - `/api/teamsales-json.asp`
  - `/api/teamsales-simple.asp`
  - `/teamsales-json-minimal-v6.asp`
- **Complexity**: Medium
- **Features**:
  - Real-time sales data
  - Multiple report formats
  - Date filtering

### Other Data APIs
- **Files**:
  - `/api/ratesheet-data.asp` - Raw ratesheet data
  - `/api/campaigns.asp` - Campaign data (possibly redundant)
  - `/api/dirlist-api.asp` through `/api/dirlist-api-v4.asp` - Older versions
  - `/api/dirlist-debug.asp` - Debug version
  - `/api/dirlist-local.asp` - Local version

### ASP Pages Using APIs
- **Files**:
  - `/cdetail.asp` - Contact details page
  - `/contact-search.html` - Contact search page
  - `/ratesheets-db.html` - Ratesheets page
  - `/pdf-reports-tier1.html` - T1 PDF reports
  - `/pdf-reports-tier2.html` - T2 PDF reports
  - `/pdf-reports-business.html` - Business PDF reports
  - `/sales-report-daily.html` - Daily sales reports
  - `/sales-report-weekly.html` - Weekly sales reports

## Recommended Migration Order

1. ~~**Contact Search API**~~ - ✅ Complete
2. ~~**Directory Listing API v5**~~ - ✅ Complete
3. **Team Sales APIs** - Used by sales report pages
4. **Remaining APIs** - Clean up older/unused versions

## Configuration Updates Needed

### Frontend JavaScript Files to Update:
1. ~~`ratesheets.js`~~ - ✅ Updated to ratesheets-updated.js
2. ~~`contact-search.js`~~ - ✅ Updated to contact-search-updated.js
3. `pdf-reports-tier1.js`, `pdf-reports-tier2.js`, `pdf-reports-business.js` - Update to use new directory API endpoint
4. `sales-report-daily.js`, `sales-report-weekly.js` - Update once team sales APIs are migrated

### Connection Strings:
- Currently hardcoded in ASP files
- Need to be moved to appsettings.json
- Consider using Azure Key Vault or similar for production