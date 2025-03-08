using System;
using System.IO;
using System.Linq;
using System.Collections.Generic;
using System.Threading.Tasks;
using MouseKeyboardSpirit.Core.Models;
using MouseKeyboardSpirit.Features.Settings;
using MouseKeyboardSpirit.Utils;

namespace MouseKeyboardSpirit.Features.ScriptManager
{
    public class ScriptManager
    {
        private static ScriptManager? _instance;
        private static readonly object _lock = new();
        private readonly Dictionary<Guid, Script> _scripts = new();
        private readonly string _scriptDirectory;
        private readonly System.Timers.Timer _autoSaveTimer;

        public static ScriptManager Instance
        {
            get
            {
                if (_instance == null)
                {
                    lock (_lock)
                    {
                        _instance ??= new ScriptManager();
                    }
                }
                return _instance;
            }
        }

        private ScriptManager()
        {
            _scriptDirectory = AppSettings.Instance.ScriptDirectory;

            // 确保脚本目录存在
            if (!Directory.Exists(_scriptDirectory))
            {
                Directory.CreateDirectory(_scriptDirectory);
            }

            // 初始化自动保存定时器
            _autoSaveTimer = new System.Timers.Timer(AppSettings.Instance.AutoSaveInterval * 60 * 1000); // 转换为毫秒
            _autoSaveTimer.Elapsed += async (s, e) => await AutoSaveAsync();
            _autoSaveTimer.Start();
        }

        public async Task<List<Script>> LoadAllScriptsAsync()
        {
            try
            {
                var scriptFiles = Directory.GetFiles(_scriptDirectory, "*.json");
                var scripts = new List<Script>();

                foreach (var file in scriptFiles)
                {
                    try
                    {
                        var script = await JsonHelper.LoadFromFileAsync<Script>(file);
                        if (script != null)
                        {
                            _scripts[script.Id] = script;
                            scripts.Add(script);
                        }
                    }
                    catch (Exception ex)
                    {
                        LogHelper.Error($"加载脚本失败: {file}", ex);
                    }
                }

                return scripts;
            }
            catch (Exception ex)
            {
                LogHelper.Error("加载所有脚本失败", ex);
                throw;
            }
        }

        public async Task SaveScriptAsync(Script script)
        {
            try
            {
                var filePath = GetScriptFilePath(script);
                await JsonHelper.SaveToFileAsync(filePath, script);
                _scripts[script.Id] = script;

                LogHelper.Info($"脚本已保存: {script.Name}");
            }
            catch (Exception ex)
            {
                LogHelper.Error($"保存脚本失败: {script.Name}", ex);
                throw;
            }
        }

        public async Task DeleteScriptAsync(Script script)
        {
            try
            {
                var filePath = GetScriptFilePath(script);
                if (File.Exists(filePath))
                {
                    File.Delete(filePath);
                }
                _scripts.Remove(script.Id);

                LogHelper.Info($"脚本已删除: {script.Name}");
            }
            catch (Exception ex)
            {
                LogHelper.Error($"删除脚本失败: {script.Name}", ex);
                throw;
            }
        }

        public async Task<Script> LoadScriptAsync(string filePath)
        {
            try
            {
                var script = await JsonHelper.LoadFromFileAsync<Script>(filePath);
                if (script == null)
                {
                    throw new Exception("无法加载脚本文件");
                }

                // 如果ID已存在，生成新的ID
                while (_scripts.ContainsKey(script.Id))
                {
                    script.Id = Guid.NewGuid();
                }

                _scripts[script.Id] = script;
                return script;
            }
            catch (Exception ex)
            {
                LogHelper.Error($"加载脚本失败: {filePath}", ex);
                throw;
            }
        }

        public async Task ExportScriptAsync(Script script, string filePath)
        {
            try
            {
                await JsonHelper.SaveToFileAsync(filePath, script);
                LogHelper.Info($"脚本已导出: {filePath}");
            }
            catch (Exception ex)
            {
                LogHelper.Error($"导出脚本失败: {script.Name}", ex);
                throw;
            }
        }

        private async Task AutoSaveAsync()
        {
            if (AppSettings.Instance.AutoSaveInterval <= 0) return;

            try
            {
                foreach (var script in _scripts.Values.Where(s => s.Events.Count > 0))
                {
                    await SaveScriptAsync(script);
                }
            }
            catch (Exception ex)
            {
                LogHelper.Error("自动保存脚本失败", ex);
            }
        }

        private string GetScriptFilePath(Script script)
        {
            return Path.Combine(_scriptDirectory, $"{script.Id}.json");
        }

        public void UpdateAutoSaveInterval(int minutes)
        {
            _autoSaveTimer.Interval = minutes * 60 * 1000;
            if (minutes > 0)
            {
                _autoSaveTimer.Start();
            }
            else
            {
                _autoSaveTimer.Stop();
            }
        }

        public void Dispose()
        {
            _autoSaveTimer.Dispose();
        }
    }
}
