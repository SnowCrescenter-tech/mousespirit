﻿﻿﻿using System;
using System.ComponentModel;
using System.Windows;
using System.Windows.Forms;
using System.Windows.Threading;
using System.Collections.ObjectModel;
using MouseKeyboardSpirit.Core.Models;
using MouseKeyboardSpirit.Core.Player;
using MouseKeyboardSpirit.Core.Recorder;
using MouseKeyboardSpirit.Features.ScriptManager;
using MouseKeyboardSpirit.Features.Settings;
using MouseKeyboardSpirit.Utils;
using MouseKeyboardSpirit.UI.Windows;

namespace MouseKeyboardSpirit
{
    public partial class MainWindow : Window
    {
        public static MainWindow? Instance { get; private set; }
        private readonly EventRecorder _recorder;
        private readonly PlayerEngine _player;
        private readonly DispatcherTimer _timer;
        private Script? _currentScript;
        private DateTime _recordStartTime;

        public ObservableCollection<Script> Scripts { get; } = new();
        public ObservableCollection<ActionEvent> Events { get; } = new();

        public MainWindow()
        {
            InitializeComponent();
            
            // 初始化录制器和播放器
            _recorder = new EventRecorder();
            _player = new PlayerEngine();

            // 设置事件处理
            _recorder.EventRecorded += OnEventRecorded;
            _player.EventExecuted += OnEventExecuted;
            _player.PlaybackCompleted += OnPlaybackCompleted;
            _player.PlaybackError += OnPlaybackError;

            // 初始化定时器
            _timer = new DispatcherTimer
            {
                Interval = TimeSpan.FromMilliseconds(100)
            };
            _timer.Tick += OnTimerTick;

            // 加载脚本列表
            LoadScripts();

            // 初始化托盘图标
            InitializeTrayIcon();

            // 更新UI状态
            UpdateUIState();
        }

        private async void LoadScripts()
        {
            Scripts.Clear();
            var scripts = await ScriptManager.Instance.LoadAllScriptsAsync();
            foreach (var script in scripts)
            {
                Scripts.Add(script);
            }
        }

        private void OnEventRecorded(object? sender, ActionEvent e)
        {
            Dispatcher.Invoke(() =>
            {
                if (_currentScript == null)
                {
                    _currentScript = new Script
                    {
                        Name = $"新建脚本_{DateTime.Now:yyyyMMdd_HHmmss}"
                    };
                    Scripts.Add(_currentScript);
                    lstScripts.SelectedItem = _currentScript;
                }

                _currentScript.Events.Add(e);
                Events.Add(e);
            });
        }

        private void OnEventExecuted(object? sender, ActionEvent e)
        {
            Dispatcher.Invoke(() =>
            {
                txtPlaybackInfo.Text = $"正在执行: {e.Description}";
            });
        }

        private void OnPlaybackCompleted(object? sender, EventArgs e)
        {
            Dispatcher.Invoke(() =>
            {
                txtStatus.Text = "回放完成";
                txtPlaybackInfo.Text = string.Empty;
                UpdateUIState();
            });
        }

        private void OnPlaybackError(object? sender, Exception e)
        {
            Dispatcher.Invoke(() =>
            {
                MessageBox.Show(this, $"回放出错: {e.Message}", "错误", MessageBoxButton.OK, MessageBoxImage.Error);
                txtStatus.Text = "回放错误";
                UpdateUIState();
            });
        }

        private void OnTimerTick(object? sender, EventArgs e)
        {
            if (_recorder.IsRecording)
            {
                var elapsed = DateTime.Now - _recordStartTime;
                txtRecordTime.Text = $"录制时间: {elapsed:hh\\:mm\\:ss}";
            }
        }

        private void OnRecordClick(object sender, RoutedEventArgs e)
        {
            try
            {
                _recorder.Start();
                _recordStartTime = DateTime.Now;
                _timer.Start();
                txtStatus.Text = "正在录制...";
                UpdateUIState();
            }
            catch (Exception ex)
            {
                MessageBox.Show(this, $"启动录制失败: {ex.Message}", "错误", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        private void OnStopClick(object sender, RoutedEventArgs e)
        {
            if (_recorder.IsRecording)
            {
                _recorder.Stop();
                _timer.Stop();
                txtStatus.Text = "就绪";
                txtRecordTime.Text = string.Empty;
            }
            else if (_player.IsPlaying)
            {
                _player.Stop();
                txtStatus.Text = "就绪";
                txtPlaybackInfo.Text = string.Empty;
            }
            UpdateUIState();
        }

        private async void OnPlayClick(object sender, RoutedEventArgs e)
        {
            if (_currentScript == null || _currentScript.Events.Count == 0)
            {
                MessageBox.Show(this, "没有可回放的脚本", "提示", MessageBoxButton.OK, MessageBoxImage.Information);
                return;
            }

            try
            {
                txtStatus.Text = "正在回放...";
                UpdateUIState();
                await _player.PlayAsync(_currentScript.Events.ToArray(), _currentScript.Settings.PlaybackSpeed);
            }
            catch (Exception ex)
            {
                MessageBox.Show(this, $"启动回放失败: {ex.Message}", "错误", MessageBoxButton.OK, MessageBoxImage.Error);
                UpdateUIState();
            }
        }

        private void OnPauseClick(object sender, RoutedEventArgs e)
        {
            if (!_player.IsPlaying) return;

            if (_player.IsPaused)
            {
                _player.Resume();
                txtStatus.Text = "正在回放...";
            }
            else
            {
                _player.Pause();
                txtStatus.Text = "回放已暂停";
            }
            UpdateUIState();
        }

        private NotifyIcon? _notifyIcon;

        private void InitializeTrayIcon()
        {
            _notifyIcon = new NotifyIcon
            {
                Icon = new System.Drawing.Icon("Resources/Icons/tray.ico"),
                Text = "鼠标按键精灵",
                Visible = true
            };

            _notifyIcon.MouseClick += (s, e) =>
            {
                if (e.Button == MouseButtons.Left)
                {
                    Show();
                    WindowState = WindowState.Normal;
                    Activate();
                }
            };

            var contextMenu = new ContextMenuStrip();
            contextMenu.Items.Add("显示主窗口", null, (s, e) =>
            {
                Show();
                WindowState = WindowState.Normal;
                Activate();
            });
            contextMenu.Items.Add("开始录制", null, (s, e) => OnRecordClick(null, null));
            contextMenu.Items.Add("停止", null, (s, e) => OnStopClick(null, null));
            contextMenu.Items.Add("开始回放", null, (s, e) => OnPlayClick(null, null));
            contextMenu.Items.Add("-");
            contextMenu.Items.Add("退出", null, (s, e) => Close());

            _notifyIcon.ContextMenuStrip = contextMenu;
        }

        private void ShowTrayBalloon(string title, string text, ToolTipIcon icon = ToolTipIcon.Info)
        {
            if (_notifyIcon != null && AppSettings.Instance.ShowBalloonTips)
            {
                _notifyIcon.ShowBalloonTip(3000, title, text, icon);
            }
        }

        private void OnSettingsClick(object sender, RoutedEventArgs e)
        {
            var settingsWindow = new SettingsWindow
            {
                Owner = this
            };

            if (settingsWindow.ShowDialog() == true)
            {
                // 设置已保存，可以在这里更新UI或其他相关状态
                UpdateTrayIconVisibility();
            }
        }

        private void UpdateTrayIconVisibility()
        {
            if (_notifyIcon != null)
            {
                _notifyIcon.Visible = AppSettings.Instance.MinimizeToTrayOnClose ||
                                    AppSettings.Instance.MinimizeToTrayOnStart;
            }
        }

        protected override void OnStateChanged(EventArgs e)
        {
            base.OnStateChanged(e);

            if (WindowState == WindowState.Minimized && 
                AppSettings.Instance.MinimizeToTrayOnClose)
            {
                Hide();
                ShowTrayBalloon("提示", "应用程序已最小化到系统托盘");
            }
        }

        protected override void OnClosing(CancelEventArgs e)
        {
            if (AppSettings.Instance.MinimizeToTrayOnClose)
            {
                e.Cancel = true;
                Hide();
                ShowTrayBalloon("提示", "应用程序已最小化到系统托盘");
            }
            else
            {
                base.OnClosing(e);
            }
        }

        private void OnScriptSelectionChanged(object sender, System.Windows.Controls.SelectionChangedEventArgs e)
        {
            _currentScript = lstScripts.SelectedItem as Script;
            Events.Clear();
            if (_currentScript?.Events != null)
            {
                foreach (var evt in _currentScript.Events)
                {
                    Events.Add(evt);
                }
            }
        }

        private void UpdateUIState()
        {
            btnRecord.IsEnabled = !_recorder.IsRecording && !_player.IsPlaying;
            btnStop.IsEnabled = _recorder.IsRecording || _player.IsPlaying;
            btnPlay.IsEnabled = !_recorder.IsRecording && !_player.IsPlaying && _currentScript != null;
            btnPause.IsEnabled = _player.IsPlaying;
        }

        protected override void OnSourceInitialized(EventArgs e)
        {
            base.OnSourceInitialized(e);
            Instance = this;
            
            // 获取窗口句柄并初始化热键管理器
            var helper = new System.Windows.Interop.WindowInteropHelper(this);
            HotkeyManager.Initialize(helper.Handle);

            // 添加消息处理
            var source = System.Windows.Interop.HwndSource.FromHwnd(helper.Handle);
            source?.AddHook(WndProc);
        }

        protected override void OnClosed(EventArgs e)
        {
            if (_notifyIcon != null)
            {
                _notifyIcon.Dispose();
                _notifyIcon = null;
            }
            base.OnClosed(e);
            _recorder.Stop();
            _player.Stop();
            HotkeyManager.UnregisterAllHotkeys();
            Instance = null;
        }

        private IntPtr WndProc(IntPtr hwnd, int msg, IntPtr wParam, IntPtr lParam, ref bool handled)
        {
            const int WM_HOTKEY = 0x0312;

            if (msg == WM_HOTKEY)
            {
                HotkeyManager.ProcessHotkey(wParam);
                handled = true;
            }

            return IntPtr.Zero;
        }

        // 新增脚本管理方法
        public async void SaveCurrentScript()
        {
            if (_currentScript != null)
            {
                try
                {
                    await ScriptManager.Instance.SaveScriptAsync(_currentScript);
                    txtStatus.Text = "脚本已保存";
                }
                catch (Exception ex)
                {
                    MessageBox.Show(this, $"保存脚本失败: {ex.Message}", "错误", MessageBoxButton.OK, MessageBoxImage.Error);
                }
            }
        }

        public async void OpenScript()
        {
            var dialog = new Microsoft.Win32.OpenFileDialog
            {
                Filter = "脚本文件 (*.json)|*.json|所有文件 (*.*)|*.*",
                InitialDirectory = AppSettings.Instance.ScriptDirectory
            };

            if (dialog.ShowDialog() == true)
            {
                try
                {
                    var script = await ScriptManager.Instance.LoadScriptAsync(dialog.FileName);
                    if (!Scripts.Contains(script))
                    {
                        Scripts.Add(script);
                    }
                    lstScripts.SelectedItem = script;
                    txtStatus.Text = "脚本已加载";
                }
                catch (Exception ex)
                {
                    MessageBox.Show(this, $"加载脚本失败: {ex.Message}", "错误", MessageBoxButton.OK, MessageBoxImage.Error);
                }
            }
        }

        public void CreateNewScript()
        {
            _currentScript = new Script
            {
                Name = $"新建脚本_{DateTime.Now:yyyyMMdd_HHmmss}"
            };
            Scripts.Add(_currentScript);
            lstScripts.SelectedItem = _currentScript;
            Events.Clear();
            txtStatus.Text = "已创建新脚本";
        }
    }
}
