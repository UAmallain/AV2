namespace AV2.API.Helpers
{
    public static class DatabaseHelper
    {
        /// <summary>
        /// Configures Dapper settings
        /// </summary>
        public static void ConfigureDapper()
        {
            // Set default string comparison to case-insensitive
            Dapper.DefaultTypeMap.MatchNamesWithUnderscores = true;
        }
    }
}