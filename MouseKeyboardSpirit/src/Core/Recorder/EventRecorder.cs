using System;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using MouseKeyboardSpirit.Core.Models;

namespace MouseKeyboardSpirit.Core.Recorder
{
    public class EventRecorder
    {
        private bool _isRecording;
        private IntPtr _hookMouseID = IntPtr.Zero;
        private IntPtr _hookKeyboardID = IntPtr.Zero;
        private Win32.HookProc _hookMouseProc;
        private Win32.HookProc _hookKeyboardProc;

        public event EventHandler<ActionEvent>? EventRecorded;

        public bool IsRecording => _isRecording;

        public void Start()
        {
            if (_isRecording) return;

            _hookMouseProc = MouseHookProc;
            _hookKeyboardProc = KeyboardHookProc;

            _hookMouseID = Win32.SetWindowsHookEx(
                Win32.WH_MOUSE_LL,
                _hookMouseProc,
                GetModuleHandle(null),
                0);

            _hookKeyboardID = Win32.SetWindowsHookEx(
                Win32.WH_KEYBOARD_LL,
                _hookKeyboardProc,
                GetModuleHandle(null),
                0);

            if (_hookMouseID == IntPtr.Zero || _hookKeyboardID == IntPtr.Zero)
            {
                Stop();
                throw new Exception("Failed to install hooks");
            }

            _isRecording = true;
        }

        public void Stop()
        {
            if (!_isRecording) return;

            if (_hookMouseID != IntPtr.Zero)
            {
                Win32.UnhookWindowsHookEx(_hookMouseID);
                _hookMouseID = IntPtr.Zero;
            }

            if (_hookKeyboardID != IntPtr.Zero)
            {
                Win32.UnhookWindowsHookEx(_hookKeyboardID);
                _hookKeyboardID = IntPtr.Zero;
            }

            _isRecording = false;
        }

        private IntPtr MouseHookProc(int nCode, IntPtr wParam, IntPtr lParam)
        {
            if (nCode >= 0)
            {
                var mouseHook = (Win32.MSLLHOOKSTRUCT)Marshal.PtrToStructure(lParam, typeof(Win32.MSLLHOOKSTRUCT));
                var message = (Win32.WindowsMessages)wParam;

                var eventType = message switch
                {
                    Win32.WindowsMessages.WM_LBUTTONDOWN => MouseEventType.Down,
                    Win32.WindowsMessages.WM_LBUTTONUP => MouseEventType.Up,
                    Win32.WindowsMessages.WM_RBUTTONDOWN => MouseEventType.Down,
                    Win32.WindowsMessages.WM_RBUTTONUP => MouseEventType.Up,
                    Win32.WindowsMessages.WM_MBUTTONDOWN => MouseEventType.Down,
                    Win32.WindowsMessages.WM_MBUTTONUP => MouseEventType.Up,
                    Win32.WindowsMessages.WM_MOUSEMOVE => MouseEventType.Move,
                    Win32.WindowsMessages.WM_MOUSEWHEEL => MouseEventType.Wheel,
                    _ => MouseEventType.Move
                };

                var button = message switch
                {
                    Win32.WindowsMessages.WM_LBUTTONDOWN or Win32.WindowsMessages.WM_LBUTTONUP => Models.MouseButton.Left,
                    Win32.WindowsMessages.WM_RBUTTONDOWN or Win32.WindowsMessages.WM_RBUTTONUP => Models.MouseButton.Right,
                    Win32.WindowsMessages.WM_MBUTTONDOWN or Win32.WindowsMessages.WM_MBUTTONUP => Models.MouseButton.Middle,
                    Win32.WindowsMessages.WM_XBUTTONDOWN or Win32.WindowsMessages.WM_XBUTTONUP => 
                        ((mouseHook.mouseData >> 16) == 1) ? Models.MouseButton.XButton1 : Models.MouseButton.XButton2,
                    _ => Models.MouseButton.Left
                };

                var wheelDelta = message == Win32.WindowsMessages.WM_MOUSEWHEEL ? 
                    (short)((mouseHook.mouseData >> 16) & 0xFFFF) : 0;

                var mouseEvent = new MouseEvent(
                    mouseHook.pt.x,
                    mouseHook.pt.y,
                    button,
                    eventType,
                    wheelDelta);

                EventRecorded?.Invoke(this, mouseEvent);
            }

            return Win32.CallNextHookEx(_hookMouseID, nCode, wParam, lParam);
        }

        private IntPtr KeyboardHookProc(int nCode, IntPtr wParam, IntPtr lParam)
        {
            if (nCode >= 0)
            {
                var keyboardHook = (Win32.KBDLLHOOKSTRUCT)Marshal.PtrToStructure(lParam, typeof(Win32.KBDLLHOOKSTRUCT));
                var message = (Win32.WindowsMessages)wParam;

                var eventType = message switch
                {
                    Win32.WindowsMessages.WM_KEYDOWN or Win32.WindowsMessages.WM_SYSKEYDOWN => KeyEventType.KeyDown,
                    Win32.WindowsMessages.WM_KEYUP or Win32.WindowsMessages.WM_SYSKEYUP => KeyEventType.KeyUp,
                    _ => KeyEventType.KeyPress
                };

                var isSystemKey = message == Win32.WindowsMessages.WM_SYSKEYDOWN || 
                                message == Win32.WindowsMessages.WM_SYSKEYUP;

                var keyEvent = new KeyboardEvent(
                    (Keys)keyboardHook.vkCode,
                    eventType,
                    (keyboardHook.flags & Win32.LLKHF_EXTENDED) != 0,
                    isSystemKey);

                EventRecorded?.Invoke(this, keyEvent);
            }

            return Win32.CallNextHookEx(_hookKeyboardID, nCode, wParam, lParam);
        }

        [DllImport("kernel32.dll")]
        private static extern IntPtr GetModuleHandle(string? lpModuleName);
    }
}
