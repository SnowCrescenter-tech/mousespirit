using System;
using System.IO;
using Serilog;
using Serilog.Events;

namespace MouseKeyboardSpirit.Utils
{
    public static class LogHelper
    {
        private static readonly ILogger _logger;

        static LogHelper()
        {
            var logPath = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
                "MouseKeyboardSpirit",
                "Logs",
                "log-.txt");

            _logger = new LoggerConfiguration()
                .MinimumLevel.Debug()
                .WriteTo.File(
                    logPath,
                    rollingInterval: RollingInterval.Day,
                    rollOnFileSizeLimit: true,
                    fileSizeLimitBytes: 10 * 1024 * 1024, // 10MB
                    retainedFileCountLimit: 31,
                    outputTemplate: "{Timestamp:yyyy-MM-dd HH:mm:ss.fff} [{Level:u3}] {Message:lj}{NewLine}{Exception}")
                .CreateLogger();
        }

        public static void Debug(string message)
        {
            _logger.Debug(message);
        }

        public static void Info(string message)
        {
            _logger.Information(message);
        }

        public static void Warning(string message)
        {
            _logger.Warning(message);
        }

        public static void Error(string message, Exception? exception = null)
        {
            if (exception != null)
            {
                _logger.Error(exception, message);
            }
            else
            {
                _logger.Error(message);
            }
        }

        public static void Fatal(string message, Exception? exception = null)
        {
            if (exception != null)
            {
                _logger.Fatal(exception, message);
            }
            else
            {
                _logger.Fatal(message);
            }
        }

        public static void ConfigureMinimumLevel(LogEventLevel level)
        {
            var logPath = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
                "MouseKeyboardSpirit",
                "Logs",
                "log-.txt");

            var logger = new LoggerConfiguration()
                .MinimumLevel.Is(level)
                .WriteTo.File(
                    logPath,
                    rollingInterval: RollingInterval.Day,
                    rollOnFileSizeLimit: true,
                    fileSizeLimitBytes: 10 * 1024 * 1024,
                    retainedFileCountLimit: 31,
                    outputTemplate: "{Timestamp:yyyy-MM-dd HH:mm:ss.fff} [{Level:u3}] {Message:lj}{NewLine}{Exception}")
                .CreateLogger();

            Log.Logger = logger;
        }

        public static void CloseAndFlush()
        {
            Log.CloseAndFlush();
        }
    }
}
