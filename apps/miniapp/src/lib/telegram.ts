import WebApp from '@twa-dev/sdk';

/**
 * Инициализация Telegram Web App SDK
 */
export function initTelegramWebApp(): void {
  WebApp.ready();
  WebApp.expand();

  // Применяем тему Telegram
  if (WebApp.themeParams.bg_color) {
    document.documentElement.style.setProperty(
      '--tg-theme-bg-color',
      WebApp.themeParams.bg_color
    );
  }
  if (WebApp.themeParams.text_color) {
    document.documentElement.style.setProperty(
      '--tg-theme-text-color',
      WebApp.themeParams.text_color
    );
  }
  if (WebApp.themeParams.hint_color) {
    document.documentElement.style.setProperty(
      '--tg-theme-hint-color',
      WebApp.themeParams.hint_color
    );
  }
  if (WebApp.themeParams.link_color) {
    document.documentElement.style.setProperty(
      '--tg-theme-link-color',
      WebApp.themeParams.link_color
    );
  }
  if (WebApp.themeParams.button_color) {
    document.documentElement.style.setProperty(
      '--tg-theme-button-color',
      WebApp.themeParams.button_color
    );
  }
  if (WebApp.themeParams.button_text_color) {
    document.documentElement.style.setProperty(
      '--tg-theme-button-text-color',
      WebApp.themeParams.button_text_color
    );
  }
  if (WebApp.themeParams.secondary_bg_color) {
    document.documentElement.style.setProperty(
      '--tg-theme-secondary-bg-color',
      WebApp.themeParams.secondary_bg_color
    );
  }
}

export { WebApp };

