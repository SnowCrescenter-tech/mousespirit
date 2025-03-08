using System;
using System.Collections.Generic;
using Newtonsoft.Json;
using MouseKeyboardSpirit.Features.RandomEngine;

namespace MouseKeyboardSpirit.Core.Models
{
    public class Script
    {
        [JsonProperty("id")]
        public Guid Id { get; set; } = Guid.NewGuid();

        [JsonProperty("name")]
        public string Name { get; set; } = string.Empty;

        [JsonProperty("description")]
        public string Description { get; set; } = string.Empty;

        [JsonProperty("createTime")]
        public DateTime CreateTime { get; set; } = DateTime.Now;

        [JsonProperty("updateTime")]
        public DateTime UpdateTime { get; set; } = DateTime.Now;

        [JsonProperty("events")]
        public List<ActionEvent> Events { get; set; } = new();

        [JsonProperty("settings")]
        public ScriptSettings Settings { get; set; } = new();

        [JsonProperty("tags")]
        public List<string> Tags { get; set; } = new();

        [JsonProperty("totalExecutions")]
        public int TotalExecutions { get; set; }

        [JsonProperty("lastExecutionTime")]
        public DateTime? LastExecutionTime { get; set; }

        public void UpdateMetadata()
        {
            UpdateTime = DateTime.Now;
            TotalExecutions++;
            LastExecutionTime = DateTime.Now;
        }

        public Script Clone()
        {
            return new Script
            {
                Id = Guid.NewGuid(), // 新的ID
                Name = $"{Name}_副本",
                Description = Description,
                CreateTime = DateTime.Now,
                UpdateTime = DateTime.Now,
                Events = new List<ActionEvent>(Events),
                Settings = Settings.Clone(),
                Tags = new List<string>(Tags),
                TotalExecutions = 0,
                LastExecutionTime = null
            };
        }
    }

    public class ScriptSettings
    {
        [JsonProperty("playbackSpeed")]
        public double PlaybackSpeed { get; set; } = 1.0;

        [JsonProperty("loopCount")]
        public int LoopCount { get; set; } = 1;

        [JsonProperty("loopInterval")]
        public int LoopInterval { get; set; } = 1000; // 毫秒

        [JsonProperty("autoStart")]
        public bool AutoStart { get; set; }

        [JsonProperty("startDelay")]
        public int StartDelay { get; set; }

        [JsonProperty("stopHotkey")]
        public string StopHotkey { get; set; } = "Escape";

        [JsonProperty("randomizationSettings")]
        public RandomizationSettings RandomizationSettings { get; set; } = new();

        public ScriptSettings Clone()
        {
            return new ScriptSettings
            {
                PlaybackSpeed = PlaybackSpeed,
                LoopCount = LoopCount,
                LoopInterval = LoopInterval,
                AutoStart = AutoStart,
                StartDelay = StartDelay,
                StopHotkey = StopHotkey,
                RandomizationSettings = RandomizationSettings.Clone()
            };
        }
    }
}
