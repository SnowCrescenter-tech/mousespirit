using System;
using MouseKeyboardSpirit.Features.RandomEngine;

namespace MouseKeyboardSpirit.Core.Models
{
    public enum ActionType
    {
        Mouse,
        Keyboard
    }

    public abstract class ActionEvent
    {
        public ActionType Type { get; protected set; }
        public int Delay { get; set; }
        public bool RandomDelay { get; set; }
        public string? Description { get; set; }

        public abstract ActionEvent Clone();
        public abstract ActionEvent Randomize(RandomizationSettings settings);
    }
}
