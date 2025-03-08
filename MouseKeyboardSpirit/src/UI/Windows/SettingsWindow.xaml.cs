using System;
using System.Windows;
using System.Windows.Forms;
using MouseKeyboardSpirit.Features.Settings;
using MouseKeyboardSpirit.Utils;

namespace MouseKeyboardSpirit.UI.Windows
{
    public partial class SettingsWindow : Window
    {
        private readonly AppSettings _settings;
        private readonly string _originalScriptPath;
        private readonly HotkeyManager _hotkeyManager;

        public SettingsWindow()
        {
            InitializeComponent();
            _settings = AppSettings.Instance;
            _originalScriptPath = _settings.ScriptDirectory;

            // 加载当前设置
            LoadSettings();
            
            // 设置数据上下文
            DataContext = _settings;
        }

        private void LoadSettings()
        {
            txtScriptPath.Text = _settings.ScriptDirectory;

            // 设置自动保存间隔
            foreach (System.Windows.Controls.ComboBoxItem item in cmbAutoSave.Items)
            {
                if ((int)item.Tag == _settings.AutoSaveInterval)
                {
                    cmbAutoSave.SelectedItem = item;
                    break;
                }
            }

            // 设置播放速度
            foreach (System.Windows.Controls.ComboBoxItem item in cmbPlaybackSpeed.Items)
            {
                if ((double)item.Tag == _settings.DefaultPlaybackSpeed)
                {
                    cmbPlaybackSpeed.SelectedItem = item;
                    break;
                }
            }

            // 设置循环次数
            foreach (System.Windows.Controls.ComboBoxItem item in cmbLoopCount.Items)
            {
                if ((int)item.Tag == _settings.DefaultLoopCount)
                {
                    cmbLoopCount.SelectedItem = item;
                    break;
                }
            }

            // 加载快捷键列表
            LoadHotkeysList();
        }

        private void LoadHotkeysList()
        {
            var hotkeys = new[]
            {
                new { Description = "开始录制", KeyDisplay = "F7" },
                new { Description = "停止", KeyDisplay = "F8" },
                new { Description = "开始回放", KeyDisplay = "F9" },
                new { Description = "暂停回放", KeyDisplay = "F11" },
                new { Description = "保存脚本", KeyDisplay = "Ctrl + S" },
                new { Description = "打开脚本", KeyDisplay = "Ctrl + O" },
                new { Description = "新建脚本", KeyDisplay = "Ctrl + N" },
            };

            lstHotkeys.ItemsSource = hotkeys;
        }

        private void OnBrowseScriptPath(object sender, RoutedEventArgs e)
        {
            using var dialog = new FolderBrowserDialog
            {
                Description = "选择脚本保存位置",
                SelectedPath = txtScriptPath.Text
            };

            if (dialog.ShowDialog() == System.Windows.Forms.DialogResult.OK)
            {
                txtScriptPath.Text = dialog.SelectedPath;
                _settings.ScriptDirectory = dialog.SelectedPath;
            }
        }

        private void OnOK(object sender, RoutedEventArgs e)
        {
            try
            {
                // 保存设置
                _settings.AutoSaveInterval = (int)((System.Windows.Controls.ComboBoxItem)cmbAutoSave.SelectedItem).Tag;
                _settings.DefaultPlaybackSpeed = (double)((System.Windows.Controls.ComboBoxItem)cmbPlaybackSpeed.SelectedItem).Tag;
                _settings.DefaultLoopCount = (int)((System.Windows.Controls.ComboBoxItem)cmbLoopCount.SelectedItem).Tag;

                // 如果脚本目录发生改变，询问是否移动现有脚本
                if (_originalScriptPath != _settings.ScriptDirectory)
                {
                    var result = System.Windows.MessageBox.Show(
                        "脚本保存位置已更改，是否将现有脚本移动到新位置？",
                        "确认",
                        MessageBoxButton.YesNo,
                        MessageBoxImage.Question);

                    if (result == MessageBoxResult.Yes)
                    {
                        // TODO: 实现脚本文件迁移
                    }
                }

                // 保存设置到配置文件
                _settings.Save();

                DialogResult = true;
            }
            catch (Exception ex)
            {
                System.Windows.MessageBox.Show(
                    $"保存设置时出错：{ex.Message}",
                    "错误",
                    MessageBoxButton.OK,
                    MessageBoxImage.Error);
            }
        }

        private void OnCancel(object sender, RoutedEventArgs e)
        {
            // 恢复原始设置
            _settings.ScriptDirectory = _originalScriptPath;
            DialogResult = false;
        }
    }
}
