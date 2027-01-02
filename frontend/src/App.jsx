import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Home from './website/pages/home/home'
import Features from './website/pages/features/features'
import About from './website/pages/about/about'
import Login from './website/pages/login/login'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/features" element={<Features />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
