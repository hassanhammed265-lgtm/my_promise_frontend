import Navbar from './layout/Navbar'
import Footer from './layout/Footer'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Hero from './pages/Hero'
import About from './pages/About'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Contact from './pages/Contact'
import Register from './pages/Register'
import Login from './pages/Login'
import Signout from './components/Signout'
import ScrollToTop from './components/ScrollToTop'
import NotFound from './pages/NotFound'
import { useContext } from 'react'
import { storeContext } from './context/storeContext'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

function App() {
  const { isAuth } = useContext(storeContext);
  return (
    <Router>
      <ScrollToTop />
      <Navbar />
      <ToastContainer newestOnTop autoClose={3000} />
      <Routes>
        <Route path="/" element={isAuth ? <Dashboard /> : <Hero />} />
        {/* Logged in users go to the dashboard instead of login/register */}
        <Route path="/register" element={isAuth ? <Navigate to="/" replace /> : <Register />} />
        <Route path="/login" element={isAuth ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/profile" element={isAuth ? <Profile /> : <Navigate to="/login" replace />} />
        <Route path="/signout" element={isAuth ? <Signout /> : <Navigate to="/" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </Router>
  )
}

export default App
