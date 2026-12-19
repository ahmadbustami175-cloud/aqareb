export function Star({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <rect x="4" y="4" width="12" height="12" />
      <rect x="4" y="4" width="12" height="12" transform="rotate(45 10 10)" />
    </svg>
  )
}

/** ترويسة التطبيق */
export function Brand() {
  return (
    <header
      className="mb-[22px] pb-[18px] pt-1.5 text-center"
      style={{ borderBottom: '1px solid transparent', borderImage: 'linear-gradient(to left, transparent, var(--color-gold), transparent) 1' }}
    >
      <div className="mb-2 flex justify-center text-gold">
        <Star />
      </div>
      <h1 className="font-kufi text-[clamp(2.4rem,9vw,3.2rem)] font-bold text-gold">عقارب</h1>
      <span className="text-[0.85rem] tracking-[0.04em] text-muted">خزانة الساعات الفاخرة</span>
    </header>
  )
}
