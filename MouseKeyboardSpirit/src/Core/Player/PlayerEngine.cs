using System;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using System.Drawing;
using MouseKeyboardSpirit.Core.Models;
using MouseKeyboardSpirit.Features.RandomEngine;

namespace MouseKeyboardSpirit.Core.Player
{
    public class PlayerEngine
    {
        private CancellationTokenSource? _cancellationTokenSource;
        private bool _isPaused;
        private TaskCompletionSource<bool>? _pauseCompletionSource;
        private readonly RandomizationEngine _randomizationEngine;
        private Point _lastMousePosition;

        public event EventHandler<ActionEvent>? EventExecuted;
        public event EventHandler? PlaybackCompleted;
        public event EventHandler<Exception>? PlaybackError;

        public bool IsPlaying => _cancellationTokenSource != null;
        public bool IsPaused => _isPaused;

        public async Task PlayAsync(ActionEvent[] events, int speedMultiplier = 1, RandomizationSettings? randomizationSettings = null)
        {
            if (events == null || events.Length == 0) return;
            if (IsPlaying) return;

            _cancellationTokenSource = new CancellationTokenSource();
            _isPaused = false;
            
            if (randomizationSettings != null)
            {
                _randomizationEngine = new RandomizationEngine(randomizationSettings);
            }

            try
            {
                await Task.Run(async () =>
                {
                    foreach (var evt in events)
                    {
                        if (_cancellationTokenSource.Token.IsCancellationRequested)
                            break;

                        if (_isPaused)
                        {
                            _pauseCompletionSource = new TaskCompletionSource<bool>();
                            await _pauseCompletionSource.Task;
                        }

                        // 执行延迟
                        if (evt.Delay > 0)
                        {
                            await Task.Delay(evt.Delay / speedMultiplier, _cancellationTokenSource.Token);
                        }

            // 执行事件（加入随机化）
            var randomizedEvent = _randomizationEngine.RandomizeEvent(evt);
            ExecuteEvent(randomizedEvent);

                        // 触发事件执行回调
                        EventExecuted?.Invoke(this, evt);
                    }
                }, _cancellationTokenSource.Token);

                PlaybackCompleted?.Invoke(this, EventArgs.Empty);
            }
            catch (Exception ex)
            {
                PlaybackError?.Invoke(this, ex);
            }
            finally
            {
                Stop();
            }
        }

        public void Pause()
        {
            if (!IsPlaying || _isPaused) return;
            _isPaused = true;
        }

        public void Resume()
        {
            if (!IsPlaying || !_isPaused) return;
            _isPaused = false;
            _pauseCompletionSource?.SetResult(true);
        }

        public PlayerEngine()
        {
            _randomizationEngine = new RandomizationEngine();
            _lastMousePosition = System.Windows.Forms.Cursor.Position;
        }

        public PlayerEngine(RandomizationSettings randomizationSettings)
        {
            _randomizationEngine = new RandomizationEngine(randomizationSettings);
            _lastMousePosition = System.Windows.Forms.Cursor.Position;
        }

        public void Stop()
        {
            if (_cancellationTokenSource != null)
            {
                _cancellationTokenSource.Cancel();
                _cancellationTokenSource.Dispose();
                _cancellationTokenSource = null;
            }

            _isPaused = false;
            _pauseCompletionSource?.SetResult(true);
        }

        private void ExecuteEvent(ActionEvent evt)
        {
            switch (evt)
            {
                case MouseEvent mouseEvent:
                    ExecuteMouseEvent(mouseEvent);
                    break;
                case KeyboardEvent keyboardEvent:
                    ExecuteKeyboardEvent(keyboardEvent);
                    break;
            }
        }

        private void ExecuteMouseEvent(MouseEvent evt)
        {
            // 移动鼠标
            var currentPos = _lastMousePosition;
            var targetPos = new Point(evt.X, evt.Y);

            if (evt.EventType == MouseEventType.Move)
            {
                // 生成平滑的移动路径
                foreach (var point in _randomizationEngine.GenerateMovementPath(currentPos, targetPos))
                {
                    Win32.SetCursorPos(point.X, point.Y);
                    Thread.Sleep(1); // 添加少量延迟使移动更自然
                    _lastMousePosition = point;
                }
                return;
            }

            // 对于其他鼠标事件，先移动到目标位置
            if (currentPos != targetPos)
            {
                foreach (var point in _randomizationEngine.GenerateMovementPath(currentPos, targetPos))
                {
                    Win32.SetCursorPos(point.X, point.Y);
                    Thread.Sleep(1);
                    _lastMousePosition = point;
                }
            }

            // 鼠标滚轮
            if (evt.EventType == MouseEventType.Wheel)
            {
                Win32.mouse_event(Win32.MOUSEEVENTF_WHEEL, 0, 0, evt.WheelDelta, 0);
                return;
            }

            // 鼠标按键
            int flags = evt.Button switch
            {
                MouseButton.Left => evt.EventType == MouseEventType.Down ? 
                    Win32.MOUSEEVENTF_LEFTDOWN : Win32.MOUSEEVENTF_LEFTUP,
                MouseButton.Right => evt.EventType == MouseEventType.Down ? 
                    Win32.MOUSEEVENTF_RIGHTDOWN : Win32.MOUSEEVENTF_RIGHTUP,
                MouseButton.Middle => evt.EventType == MouseEventType.Down ? 
                    Win32.MOUSEEVENTF_MIDDLEDOWN : Win32.MOUSEEVENTF_MIDDLEUP,
                MouseButton.XButton1 or MouseButton.XButton2 => evt.EventType == MouseEventType.Down ? 
                    Win32.MOUSEEVENTF_XDOWN : Win32.MOUSEEVENTF_XUP,
                _ => 0
            };

            Win32.mouse_event(flags, evt.X, evt.Y, 0, 0);
        }

        private void ExecuteKeyboardEvent(KeyboardEvent evt)
        {
            int flags = 0;

            if (evt.EventType == KeyEventType.KeyUp)
                flags |= Win32.KEYEVENTF_KEYUP;

            if (evt.IsExtendedKey)
                flags |= Win32.KEYEVENTF_EXTENDEDKEY;

            Win32.keybd_event((byte)evt.Key, 0, flags, 0);
        }
    }
}
