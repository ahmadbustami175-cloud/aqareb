import { useAuth } from '../authContext'
import { Brand } from './Brand'

/** بدل الميزات اللي بتحتاج حساب (المجتمع و«شو ألبس؟») لما يكون المستخدم ضيف */
export function LoginRequired() {
  const { exitGuest } = useAuth()
  return (
    <>
      <Brand />
      <section className="panel mt-4 text-center">
        <h2 className="text-[1.3rem]">سجّل دخول لاستخدام هذه الميزة</h2>
        <p className="mb-5 mt-2 text-[0.95rem] text-muted">هالميزة بتحتاج حساب. ساعاتك اللي أضفتها بوضع التجربة بتضل على جهازك وبنقدر ننقلها لحسابك.</p>
        <button className="btn" onClick={exitGuest}>سجّل دخول</button>
      </section>
    </>
  )
}
