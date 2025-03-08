using System;
using System.Windows;
using MouseKeyboardSpirit.Features.Settings;
using MouseKeyboardSpirit.Utils;

namespace MouseKeyboardSpirit
{
    public partial class App : Application
    {
        protected override void OnStartup(StartupEventArgs e)
        {
            base.OnStartup(e);

            try
            {
                // 初始化系统设置
                var settings = AppSettings.Instance;

                // 启用DPI感知
                Win32.EnableDPIAwareness();

                // 配置日志记录
                LogHelper.Info("应用程序启动");

                // 异常处理
                this.DispatcherUnhandledException += App_DispatcherUnhandledException;
            }
            catch (Exception ex)
            {
                MessageBox.Show($"应用程序初始化失败: {ex.Message}", "错误",
                    MessageBoxButton.OK, MessageBoxImage.Error);
                Shutdown(-1);
            }
        }

        private void App_DispatcherUnhandledException(object sender, System.Windows.Threading.DispatcherUnhandledExceptionEventArgs e)
        {
            LogHelper.Error("未处理的异常", e.Exception);
            MessageBox.Show($"发生错误: {e.Exception.Message}\n\n详细信息已记录到日志文件。", "错误",
                MessageBoxButton.OK, MessageBoxImage.Error);
            e.Handled = true;
        }

        protected override void OnExit(ExitEventArgs e)
        {
            // 保存设置
            AppSettings.Instance.Save();

            // 清理资源
            LogHelper.FlushLogs();
            LogHelper.Info("应用程序退出");

            base.OnExit(e);
        }
    }
}
