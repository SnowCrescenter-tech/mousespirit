using System;
using System.Collections.Generic;
using System.Drawing;
using MouseKeyboardSpirit.Core.Models;

namespace MouseKeyboardSpirit.Features.RandomEngine
{
    public class RandomizationEngine
    {
        private readonly Random _random = new();
        private readonly RandomizationSettings _settings;

        public RandomizationEngine(RandomizationSettings? settings = null)
        {
            _settings = settings ?? RandomizationSettings.Default;
        }

        public Point RandomizePosition(Point original)
        {
            if (!_settings.EnablePositionRandomization)
                return original;

            var offset = _settings.MaxPositionOffset;
            var dx = _random.Next(-offset, offset + 1);
            var dy = _random.Next(-offset, offset + 1);

            return new Point(original.X + dx, original.Y + dy);
        }

        public int RandomizeDelay(int originalDelay)
        {
            if (!_settings.EnableDelayRandomization)
                return originalDelay;

            var minMultiplier = _settings.MinDelayMultiplier;
            var maxMultiplier = _settings.MaxDelayMultiplier;
            var multiplier = minMultiplier + (_random.NextDouble() * (maxMultiplier - minMultiplier));

            return (int)(originalDelay * multiplier);
        }

        public IEnumerable<Point> GenerateMovementPath(Point start, Point end)
        {
            if (!_settings.EnableMovementRandomization)
            {
                yield return start;
                yield return end;
                yield break;
            }

            var points = new List<Point> { start };
            var dx = end.X - start.X;
            var dy = end.Y - start.Y;
            var distance = Math.Sqrt(dx * dx + dy * dy);
            var numPoints = Math.Max(2, (int)(distance / 10)); // 每10像素一个控制点

            for (int i = 1; i < numPoints; i++)
            {
                var t = i / (double)(numPoints - 1);
                var baseX = start.X + (dx * t);
                var baseY = start.Y + (dy * t);

                // 添加贝塞尔曲线效果
                var perpX = -dy;
                var perpY = dx;
                var perpLength = Math.Sqrt(perpX * perpX + perpY * perpY);
                if (perpLength > 0)
                {
                    perpX /= perpLength;
                    perpY /= perpLength;
                }

                var offset = _random.Next(-_settings.MaxCurveOffset, _settings.MaxCurveOffset + 1);
                offset *= (float)(Math.Sin(Math.PI * t) * _settings.MovementSmoothness);

                var x = (int)(baseX + perpX * offset);
                var y = (int)(baseY + perpY * offset);

                points.Add(new Point(x, y));
            }

            points.Add(end);

            foreach (var point in points)
            {
                yield return point;
            }
        }

        public int RandomizeKeyPressTime(int originalTime)
        {
            if (!_settings.EnableKeyboardRandomization)
                return originalTime;

            var variation = _settings.KeyPressTimeVariation;
            var delta = _random.Next(-variation, variation + 1);
            return Math.Max(10, originalTime + delta); // 确保按键时间不少于10ms
        }

        public ActionEvent RandomizeEvent(ActionEvent originalEvent)
        {
            switch (originalEvent)
            {
                case MouseEvent mouseEvent:
                    return RandomizeMouseEvent(mouseEvent);
                case KeyboardEvent keyboardEvent:
                    return RandomizeKeyboardEvent(keyboardEvent);
                default:
                    return originalEvent;
            }
        }

        private MouseEvent RandomizeMouseEvent(MouseEvent original)
        {
            var newPosition = RandomizePosition(new Point(original.X, original.Y));
            return new MouseEvent(
                newPosition.X,
                newPosition.Y,
                original.Button,
                original.EventType,
                original.WheelDelta,
                RandomizeDelay(original.Delay));
        }

        private KeyboardEvent RandomizeKeyboardEvent(KeyboardEvent original)
        {
            return new KeyboardEvent(
                original.Key,
                original.EventType,
                original.IsExtendedKey,
                original.IsSystemKey,
                RandomizeDelay(original.Delay));
        }

        /// <summary>
        /// 生成一个随机的贝塞尔曲线控制点
        /// </summary>
        public Point GenerateBezierControlPoint(Point start, Point end)
        {
            var dx = end.X - start.X;
            var dy = end.Y - start.Y;
            var distance = Math.Sqrt(dx * dx + dy * dy);

            // 生成一个随机的控制点，在起点和终点之间
            var t = _random.NextDouble();
            var baseX = start.X + (dx * t);
            var baseY = start.Y + (dy * t);

            // 添加垂直偏移
            var perpX = -dy;
            var perpY = dx;
            var perpLength = Math.Sqrt(perpX * perpX + perpY * perpY);
            if (perpLength > 0)
            {
                perpX /= perpLength;
                perpY /= perpLength;
            }

            var offset = _random.Next(-_settings.MaxCurveOffset, _settings.MaxCurveOffset + 1);
            var x = (int)(baseX + perpX * offset);
            var y = (int)(baseY + perpY * offset);

            return new Point(x, y);
        }
    }
}
