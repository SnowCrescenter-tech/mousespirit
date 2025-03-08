using System;
using Newtonsoft.Json;

namespace MouseKeyboardSpirit.Features.RandomEngine
{
    public class RandomizationSettings
    {
        // 点击位置随机化
        [JsonProperty("enablePositionRandomization")]
        public bool EnablePositionRandomization { get; set; } = true;

        [JsonProperty("maxPositionOffset")]
        public int MaxPositionOffset { get; set; } = 3; // 像素

        // 延迟时间随机化
        [JsonProperty("enableDelayRandomization")]
        public bool EnableDelayRandomization { get; set; } = true;

        [JsonProperty("minDelayMultiplier")]
        public double MinDelayMultiplier { get; set; } = 0.9;

        [JsonProperty("maxDelayMultiplier")]
        public double MaxDelayMultiplier { get; set; } = 1.1;

        // 移动轨迹随机化
        [JsonProperty("enableMovementRandomization")]
        public bool EnableMovementRandomization { get; set; } = true;

        [JsonProperty("movementSmoothness")]
        public double MovementSmoothness { get; set; } = 0.8;

        [JsonProperty("maxCurveOffset")]
        public int MaxCurveOffset { get; set; } = 10; // 像素

        // 键盘事件随机化
        [JsonProperty("enableKeyboardRandomization")]
        public bool EnableKeyboardRandomization { get; set; } = true;

        [JsonProperty("keyPressTimeVariation")]
        public int KeyPressTimeVariation { get; set; } = 20; // 毫秒

        public static RandomizationSettings Default => new();

        public RandomizationSettings Clone()
        {
            return new RandomizationSettings
            {
                EnablePositionRandomization = EnablePositionRandomization,
                MaxPositionOffset = MaxPositionOffset,
                EnableDelayRandomization = EnableDelayRandomization,
                MinDelayMultiplier = MinDelayMultiplier,
                MaxDelayMultiplier = MaxDelayMultiplier,
                EnableMovementRandomization = EnableMovementRandomization,
                MovementSmoothness = MovementSmoothness,
                MaxCurveOffset = MaxCurveOffset,
                EnableKeyboardRandomization = EnableKeyboardRandomization,
                KeyPressTimeVariation = KeyPressTimeVariation
            };
        }
    }
}
