using System;
using System.Windows.Input;
using MouseKeyboardSpirit.Features.RandomEngine;

namespace MouseKeyboardSpirit.Core.Models
{
    public enum MouseButton
    {
        Left,
        Right,
        Middle,
        XButton1,
        XButton2
    }

    public enum MouseEventType
    {
        Move,
        Down,
        Up,
        Wheel
    }

    public class MouseEvent : ActionEvent
    {
        private static readonly Random _random = new Random();

        public int X { get; set; }
        public int Y { get; set; }
        public MouseButton Button { get; set; }
        public MouseEventType EventType { get; set; }
        public int WheelDelta { get; set; }

        public MouseEvent()
        {
            Type = ActionType.Mouse;
        }

        public MouseEvent(int x, int y, MouseButton button, MouseEventType eventType, int wheelDelta = 0)
            : this()
        {
            X = x;
            Y = y;
            Button = button;
            EventType = eventType;
            WheelDelta = wheelDelta;
        }

        public override ActionEvent Clone()
        {
            return new MouseEvent(X, Y, Button, EventType, WheelDelta)
            {
                Delay = this.Delay,
                RandomDelay = this.RandomDelay,
                Description = this.Description
            };
        }

        public override ActionEvent Randomize(RandomizationSettings settings)
        {
            if (settings == null) return this.Clone();

            var clone = (MouseEvent)this.Clone();

            // 随机化坐标
            if (settings.EnablePositionRandomization && EventType == MouseEventType.Move)
            {
                var offsetX = (int)(settings.PositionRadius * (_random.NextDouble() * 2 - 1));
                var offsetY = (int)(settings.PositionRadius * (_random.NextDouble() * 2 - 1));
                clone.X += offsetX;
                clone.Y += offsetY;
            }

            // 随机化延迟时间
            if (settings.EnableDelayRandomization)
            {
                var delayOffset = (int)(settings.DelayVariance * (_random.NextDouble() * 2 - 1));
                clone.Delay = Math.Max(0, clone.Delay + delayOffset);
            }

            return clone;
        }
    }
}
