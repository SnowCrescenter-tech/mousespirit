using System;
using System.IO;
using Newtonsoft.Json;
using MouseKeyboardSpirit.Utils;

namespace MouseKeyboardSpirit.Features.Settings
{
    public class AppSettings
    {
        private static AppSettings? _instance;
        private static readonly object _lock = new();
        private const string SettingsFileName = "settings.json";

        public static AppSettings Instance
        {
            get
            {
                if (_instance == null)
                {
                    lock (_lock)
                    {
                        _instance ??= Load();
                    }
                }
                return _instance;
            }
        }

        // 脚本设置
        public string ScriptDirectory { get; set; } = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),
            "MouseKeyboardSpirit",
            "Scripts");
        
        public int AutoSaveInterval { get; set; } = 5; // 分钟

        // 界面设置
        public bool MinimizeToTrayOnStart { get; set; } = false;
        public bool MinimizeToTrayOnClose { get; set; } = true;
        public bool ShowBalloonTips { get; set; } = true;

        // 播放设置
        public double DefaultPlaybackSpeed { get; set; } = 1.0;
        public int DefaultLoopCount { get; set; } = 1;
        public bool EnableRandomDelay { get; set; } = false;

        // 随机化设置
        public int ClickRandomRange { get; set; } = 3; // 像素
        public int TimeRandomRange { get; set; } = 20; // 百分比

        private AppSettings()
        {
            // 确保脚本目录存在
            if (!Directory.Exists(ScriptDirectory))
            {
                Directory.CreateDirectory(ScriptDirectory);
            }
        }

        private static string GetSettingsFilePath()
        {
            var appDataPath = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
                "MouseKeyboardSpirit");

            if (!Directory.Exists(appDataPath))
            {
                Directory.CreateDirectory(appDataPath);
            }

            return Path.Combine(appDataPath, SettingsFileName);
        }

        private static AppSettings Load()
        {
            try
            {
                var filePath = GetSettingsFilePath();
                if (File.Exists(filePath))
                {
                    var json = File.ReadAllText(filePath);
                    var settings = JsonConvert.DeserializeObject<AppSettings>(json);
                    if (settings != null)
                    {
                        // 确保脚本目录存在
                        if (!Directory.Exists(settings.ScriptDirectory))
                        {
                            Directory.CreateDirectory(settings.ScriptDirectory);
                        }
                        return settings;
                    }
                }
            }
            catch (Exception ex)
            {
                LogHelper.Error("加载设置失败", ex);
            }

            return new AppSettings();
        }

        public void Save()
        {
            try
            {
                var json = JsonConvert.SerializeObject(this, Formatting.Indented);
                File.WriteAllText(GetSettingsFilePath(), json);
            }
            catch (Exception ex)
            {
                LogHelper.Error("保存设置失败", ex);
                throw;
            }
        }
    }
}
