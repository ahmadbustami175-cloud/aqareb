import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Collection } from './pages/Collection'
import { ShareCard } from './pages/ShareCard'
import { WatchDetail } from './pages/WatchDetail'
import { WatchForm } from './pages/WatchForm'
import { Wishlist } from './pages/Wishlist'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Collection />} />
        <Route path="add" element={<WatchForm />} />
        <Route path="edit/:id" element={<WatchForm />} />
        <Route path="watch/:id" element={<WatchDetail />} />
        <Route path="share" element={<ShareCard />} />
        <Route path="wishlist" element={<Wishlist />} />
        <Route path="*" element={<Collection />} />
      </Route>
    </Routes>
  )
}
