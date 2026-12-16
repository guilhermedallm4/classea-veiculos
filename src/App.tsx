import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import Layout from './components/Layout'
import Home from './pages/Home'
import Inventory from './pages/Inventory'
import CarDetail from './pages/CarDetail'
import Favorites from './pages/Favorites'
import Compare from './pages/Compare'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="estoque" element={<Inventory />} />
            <Route path="carro/:id" element={<CarDetail />} />
            <Route path="favoritos" element={<Favorites />} />
            <Route path="comparar" element={<Compare />} />
            <Route path="*" element={<CarDetail />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  )
}
