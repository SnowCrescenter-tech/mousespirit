using System;
using System.IO;
using System.Text;
using System.Threading.Tasks;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace MouseKeyboardSpirit.Utils
{
    public static class JsonHelper
    {
        private static readonly JsonSerializerSettings _settings = new()
        {
            Formatting = Formatting.Indented,
            NullValueHandling = NullValueHandling.Ignore,
            DateTimeZoneHandling = DateTimeZoneHandling.Local
        };

        public static string Serialize<T>(T obj)
        {
            try
            {
                return JsonConvert.SerializeObject(obj, _settings);
            }
            catch (Exception ex)
            {
                LogHelper.Error("JSON序列化失败", ex);
                throw;
            }
        }

        public static T? Deserialize<T>(string json)
        {
            try
            {
                return JsonConvert.DeserializeObject<T>(json, _settings);
            }
            catch (Exception ex)
            {
                LogHelper.Error("JSON反序列化失败", ex);
                throw;
            }
        }

        public static async Task<T?> LoadFromFileAsync<T>(string filePath)
        {
            try
            {
                if (!File.Exists(filePath))
                {
                    return default;
                }

                using var reader = new StreamReader(filePath, Encoding.UTF8);
                var json = await reader.ReadToEndAsync();
                return Deserialize<T>(json);
            }
            catch (Exception ex)
            {
                LogHelper.Error($"从文件加载JSON失败: {filePath}", ex);
                throw;
            }
        }

        public static async Task SaveToFileAsync<T>(string filePath, T obj)
        {
            try
            {
                var json = Serialize(obj);
                var directory = Path.GetDirectoryName(filePath);
                if (!string.IsNullOrEmpty(directory) && !Directory.Exists(directory))
                {
                    Directory.CreateDirectory(directory);
                }

                using var writer = new StreamWriter(filePath, false, Encoding.UTF8);
                await writer.WriteAsync(json);
            }
            catch (Exception ex)
            {
                LogHelper.Error($"保存JSON到文件失败: {filePath}", ex);
                throw;
            }
        }

        public static bool TryParseJson(string json, out JObject? result)
        {
            try
            {
                result = JObject.Parse(json);
                return true;
            }
            catch
            {
                result = null;
                return false;
            }
        }

        public static T? GetValue<T>(JObject json, string path, T? defaultValue = default)
        {
            try
            {
                var token = json.SelectToken(path);
                if (token != null)
                {
                    return token.Value<T>();
                }
            }
            catch (Exception ex)
            {
                LogHelper.Warning($"获取JSON值失败: {path}, {ex.Message}");
            }

            return defaultValue;
        }

        public static bool UpdateValue(JObject json, string path, object? value)
        {
            try
            {
                var token = json.SelectToken(path);
                if (token != null)
                {
                    token.Replace(JToken.FromObject(value ?? string.Empty));
                    return true;
                }
            }
            catch (Exception ex)
            {
                LogHelper.Warning($"更新JSON值失败: {path}, {ex.Message}");
            }

            return false;
        }
    }
}
