using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using System.Windows.Input;

namespace MouseKeyboardSpirit.Utils
{
    public class HotkeyManager
    {
        private static readonly Dictionary<int, Action> _hotkeyActions = new();
        private static int _currentId = 0;
        private static IntPtr _mainWindowHandle;

        public static void Initialize(IntPtr mainWindowHandle)
        {
            _mainWindowHandle = mainWindowHandle;
            RegisterDefaultHotkeys();
        }

        private static void RegisterDefaultHotkeys()
        {
            // 录制 - F7
            RegisterHotKey(Keys.F7, () => App.Current.Dispatcher.Invoke(() => 
                MainWindow.Instance?.OnRecordClick(null, null)));

            // 停止 - F8
            RegisterHotKey(Keys.F8, () => App.Current.Dispatcher.Invoke(() => 
                MainWindow.Instance?.OnStopClick(null, null)));

            // 回放 - F9
            RegisterHotKey(Keys.F9, () => App.Current.Dispatcher.Invoke(() => 
                MainWindow.Instance?.OnPlayClick(null, null)));

            // 暂停 - F11
            RegisterHotKey(Keys.F11, () => App.Current.Dispatcher.Invoke(() => 
                MainWindow.Instance?.OnPauseClick(null, null)));

            // 保存脚本 - Ctrl + S
            RegisterHotKey(Keys.S, () => App.Current.Dispatcher.Invoke(() => 
                MainWindow.Instance?.SaveCurrentScript()), true);

            // 打开脚本 - Ctrl + O
            RegisterHotKey(Keys.O, () => App.Current.Dispatcher.Invoke(() => 
                MainWindow.Instance?.OpenScript()), true);

            // 新建脚本 - Ctrl + N
            RegisterHotKey(Keys.N, () => App.Current.Dispatcher.Invoke(() => 
                MainWindow.Instance?.CreateNewScript()), true);
        }

        public static bool RegisterHotKey(Keys key, Action action, bool ctrl = false, bool alt = false, bool shift = false)
        {
            _currentId++;
            
            int modifiers = 0;
            if (ctrl) modifiers |= 0x0002;
            if (alt) modifiers |= 0x0001;
            if (shift) modifiers |= 0x0004;

            if (Win32.RegisterHotKey(_mainWindowHandle, _currentId, modifiers, (int)key))
            {
                _hotkeyActions[_currentId] = action;
                return true;
            }
            return false;
        }

        public static void UnregisterAllHotkeys()
        {
            foreach (int id in _hotkeyActions.Keys)
            {
                Win32.UnregisterHotKey(_mainWindowHandle, id);
            }
            _hotkeyActions.Clear();
        }

        public static void ProcessHotkey(IntPtr wParam)
        {
            int id = wParam.ToInt32();
            if (_hotkeyActions.TryGetValue(id, out Action? action))
            {
                action?.Invoke();
            }
        }

        private class Win32
        {
            [DllImport("user32.dll")]
            public static extern bool RegisterHotKey(IntPtr hWnd, int id, int fsModifiers, int vk);

            [DllImport("user32.dll")]
            public static extern bool UnregisterHotKey(IntPtr hWnd, int id);
        }
    }
}
