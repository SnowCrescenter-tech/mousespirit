using System;
using System.Windows.Forms;
using MouseKeyboardSpirit.Features.RandomEngine;

namespace MouseKeyboardSpirit.Core.Models
{
    public enum KeyEventType
    {
        KeyDown,
        KeyUp,
        KeyPress
    }

    public class KeyboardEvent : ActionEvent
    {
        private static readonly Random _random = new Random();

        public Keys Key { get; set; }
        public KeyEventType EventType { get; set; }
        public bool IsExtendedKey { get; set; }
        public bool IsSystemKey { get; set; }

        public KeyboardEvent()
        {
            Type = ActionType.Keyboard;
        }

        public KeyboardEvent(Keys key, KeyEventType eventType, bool isExtended = false, bool isSystem = false)
            : this()
        {
            Key = key;
            EventType = eventType;
            IsExtendedKey = isExtended;
            IsSystemKey = isSystem;
        }

        public override ActionEvent Clone()
        {
            return new KeyboardEvent(Key, EventType, IsExtendedKey, IsSystemKey)
            {
                Delay = this.Delay,
                RandomDelay = this.RandomDelay,
                Description = this.Description
            };
        }

        public override ActionEvent Randomize(RandomizationSettings settings)
        {
            if (settings == null) return this.Clone();

            var clone = (KeyboardEvent)this.Clone();

            // 随机化延迟时间
            if (settings.EnableDelayRandomization)
            {
                var delayOffset = (int)(settings.DelayVariance * (_random.NextDouble() * 2 - 1));
                clone.Delay = Math.Max(0, clone.Delay + delayOffset);
            }

            return clone;
        }

        public bool IsModifierKey()
        {
            return Key == Keys.Control || Key == Keys.Shift || Key == Keys.Alt ||
                   Key == Keys.LControlKey || Key == Keys.RControlKey ||
                   Key == Keys.LShiftKey || Key == Keys.RShiftKey ||
                   Key == Keys.LMenu || Key == Keys.RMenu;
        }
    }
}
