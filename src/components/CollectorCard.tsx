import { Link } from 'react-router-dom'
import type { PublicProfile } from '../lib/community'
import { countWord } from '../lib/watchUtils'
import { WatchArt } from './WatchArt'

/** بطاقة جامع ساعات بصفحة الاستكشاف */
export function CollectorCard({ p, mine }: { p: PublicProfile; mine?: boolean }) {
  return (
    <Link to={`/u/${p.handle}`} className="flex items-center gap-3.5 rounded-md border border-line bg-surface p-3.5 hover:border-gold">
      <div className="flex shrink-0">
        {p.watches.slice(0, 3).map((w, i) => (
          <WatchArt key={i} dial={w.dial} strap={w.strap} width={44} className={i ? '-ms-4' : ''} />
        ))}
        {!p.watches.length && <div className="size-11" />}
      </div>
      <div className="min-w-0 text-start">
        <h3 className="m-0 truncate font-display text-[1.2rem] font-bold">{p.displayName}</h3>
        <p className="ltr m-0 text-[0.85rem] text-muted">@{p.handle}</p>
        <p className="m-0 text-[0.8rem] text-muted">
          {countWord(p.watchCount, ['ساعة واحدة', 'ساعتان', 'ساعات', 'ساعة'])}
          {mine && <span className="ms-2 text-gold-text">مجموعتك</span>}
        </p>
      </div>
    </Link>
  )
}
