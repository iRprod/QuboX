/**
 * Компонент для отображения партнёрского дисклеймера
 */

export default function PartnerDisclaimer() {
  return (
    <div className="mt-4 p-3 bg-telegram-secondary-bg rounded-lg text-xs text-telegram-hint">
      <p>
        <strong>Партнёрская программа:</strong> Мы получаем комиссию с покупок, 
        совершённых по нашим ссылкам. Это не влияет на цены для вас.
      </p>
    </div>
  );
}

