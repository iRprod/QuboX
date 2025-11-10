import type { TrustHint } from '@/types/trust';
import { getTrustColor } from '@/lib/trust';

interface TrustHintProps {
  hint: TrustHint;
  className?: string;
}

export default function TrustHint({ hint, className = '' }: TrustHintProps) {
  const color = getTrustColor(hint.level);
  const emoji = hint.level === 'green' ? '🟢' : hint.level === 'yellow' ? '🟡' : '🔴';

  return (
    <div className={`flex items-center gap-2 text-sm ${className}`}>
      <span style={{ color }}>{emoji}</span>
      <span className="text-telegram-hint">{hint.reason}</span>
    </div>
  );
}

