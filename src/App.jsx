import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import './App.css'
import { Toaster } from 'react-hot-toast'
import { ProtectedRoute } from './utils/protected'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import TheatreDashboard from './components/theatreOwner/TheatreDashboard'
import TheatreOwnerMain from './components/theatreOwner/TheatreOwnerMain'
import AdminMain from './components/admin/AdminMain'
import AdminDashboard from './components/admin/AdminDashboard'
import AdminUsers from './components/admin/AdminUsers'
import AdminTheatres from './components/admin/AdminTheatres'
import AddTheatre from './components/commonComponent/AddTheatre'
import AddScreen from './components/commonComponent/AddScreen'
import ViewTheatre from './components/commonComponent/ViewTheatre'
import ViewScreen from './components/commonComponent/ViewScreen'
import AddSeat from './components/commonComponent/AddSeat'
import SeatLayout from './components/commonComponent/SeatLayout'
import ViewSeats from './components/commonComponent/ViewSeats'
import AddMovie from './components/commonComponent/AddMovie'
import ViewMovies from './components/commonComponent/ViewMovies'
import AddShow from './components/commonComponent/AddShow'
import ViewShows from './components/commonComponent/ViewShows'
import Register from './components/commonComponent/Register'
import NotFound from './pages/NotFound'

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
        <Route path="/register" element={<Register />} />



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
          <Route path="viewSeats/:screenId" element={<SeatLayout />} />
          <Route path="manageSeats" element={<ViewSeats />} />
          <Route path="addMovie" element={<AddMovie />} />
          <Route path="movies" element={<ViewMovies />} />
          <Route path="addShow" element={<AddShow />} />
          <Route path="viewShows" element={<ViewShows />} />
          <Route path="*" element={<NotFound />} />
        </Route>



        {/* Admin routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["SUPER_ADMIN"]}>
              <AdminMain />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="addUser" element={<Register adminMode variant="panel" />} />
          <Route path="theatres" element={<AdminTheatres />} />
          <Route path="addTheatre" element={<AddTheatre />} />
          <Route path="addScreens" element={<AddScreen />} />
          <Route path="viewScreen" element={<ViewScreen />} />
          <Route path="addSeats" element={<AddSeat />} />
          <Route path="viewSeats/:screenId" element={<SeatLayout />} />
          <Route path="manageSeats" element={<ViewSeats />} />
          <Route path="movies" element={<ViewMovies />} />
          <Route path="addMovie" element={<AddMovie />} />
          <Route path="addShow" element={<AddShow />} />
          <Route path="viewShows" element={<ViewShows />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<NotFound />} />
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
