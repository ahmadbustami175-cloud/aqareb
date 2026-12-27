export function Star({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <rect x="4" y="4" width="12" height="12" />
      <rect x="4" y="4" width="12" height="12" transform="rotate(45 10 10)" />
    </svg>
  )
}

/** شعار عقارب: نجمة ثمانية ذهبية مفرغة + عقربين (الساعات القصير باتجاه 10، الدقايق الأطول باتجاه 2) + نقطة ذهبية بالمحور */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true">
      <g fill="none" stroke="var(--color-gold)" strokeWidth="22" strokeLinejoin="miter">
        <rect x="96" y="96" width="320" height="320" />
        <rect x="96" y="96" width="320" height="320" transform="rotate(45 256 256)" />
      </g>
      <g stroke="var(--color-ink)" strokeWidth="26" strokeLinecap="round">
        <line x1="256" y1="256" x2="186.7" y2="216" />
        <line x1="256" y1="256" x2="358.2" y2="197" />
      </g>
      <circle cx="256" cy="256" r="26" fill="var(--color-gold)" />
    </svg>
  )
}

/** ترويسة التطبيق. compact = سطر وحدة صغير (الشعار + الاسم) للشاشة الرئيسية */
export function Brand({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <header className="mb-4 flex min-h-11 items-center justify-center gap-2 pt-0.5">
        <Logo size={30} />
        <h1 className="font-kufi text-[1.7rem] font-bold leading-none text-gold-text">عقارب</h1>
      </header>
    )
  }
  return (
    <header className="mb-[22px] pb-[18px] pt-1.5 text-center">
      <div className="mb-1 flex justify-center">
        <Logo size={44} />
      </div>
      <h1 className="font-kufi text-[clamp(2.4rem,9vw,3.2rem)] font-bold text-gold-text">عقارب</h1>
      <div className="gold-divider" aria-hidden="true"><i /></div>
      <span className="mt-2 block text-[0.85rem] tracking-[0.04em] text-muted">ساعاتك الفاخرة بمكان واحد</span>
    </header>
  )
}
