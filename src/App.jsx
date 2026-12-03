import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import './App.css'
import { Toaster } from 'react-hot-toast'
import { ProtectedRoute } from './utils/protected'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import TheatreDashboard from './components/theatreOwner/TheatreDashboard'
import TheatreOwnerMain from './components/theatreOwner/TheatreOwnerMain'
import AddTheatre from './components/commonComponent/AddTheatre'
import AddScreen from './components/commonComponent/AddScreen'
import ViewTheatre from './components/commonComponent/ViewTheatre'
import ViewScreen from './components/commonComponent/ViewScreen'
import AddSeat from './components/commonComponent/AddSeat'

const AppShell = () => {
  const { pathname } = useLocation()
  const isPanelRoute = pathname.startsWith('/theatre') || pathname.startsWith('/admin')

  return (
    <>
      {!isPanelRoute && <Navbar />}
      <Toaster position="top-center" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />



        {/* Theatre routes */}
        <Route
          path="/theatre"
          element={
            <ProtectedRoute allowedRoles={["TheatreOwner"]}>
              <TheatreOwnerMain />
            </ProtectedRoute>
          }
        >
          <Route index element={<TheatreDashboard />} />
          <Route path="addTheatre" element={<AddTheatre />} />
          <Route path="addScreens" element={<AddScreen />} />
          <Route path="viewTheatre" element={<ViewTheatre />} />
          <Route path="viewScreen" element={<ViewScreen />} />
          <Route path="addSeats" element={<AddSeat />} />
        </Route>



      </Routes>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>

  )
}

export default App
