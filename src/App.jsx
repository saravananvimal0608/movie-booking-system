import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { CityProvider } from './context/CityContext'
import './App.css'
import { Toaster } from 'react-hot-toast'
import { ProtectedRoute } from './utils/protected'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Login from './pages/Login'
import TheatreDashboard from './components/theatreOwner/TheatreDashboard'
import TheatreOwnerMain from './components/theatreOwner/TheatreOwnerMain'
import AdminMain from './components/admin/AdminMain'
import AdminDashboard from './components/admin/AdminDashboard'
import AdminUsers from './components/admin/AdminUsers'
import AdminTheatres from './components/admin/AdminTheatres'
import AdminBanners from './components/admin/AdminBanners'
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
import Movies from './components/userComponent/Movies'
import AllTheatres from './components/userComponent/AllTheatres'
import FilmDetail from './pages/FilmDetail'
import Booking from './components/userComponent/Booking'
import SeatSelection from './components/userComponent/SeatSelection'
import MyBookings from './components/userComponent/MyBookings'
import BookingConfirmation from './components/userComponent/BookingConfirmation'

const AppShell = () => {
  const { pathname } = useLocation()
  const isPanelRoute = pathname.startsWith('/theatre') || pathname.startsWith('/admin') || pathname.startsWith('/login') || pathname.startsWith('/register') || pathname.startsWith('/seatSelection') || pathname.startsWith('/booking-confirmation')

  return (
    <>
      {!isPanelRoute && <Navbar />}
      <Toaster position="top-center" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/movies" element={<Movies />} />
        <Route path="/films/:id" element={<FilmDetail />} />
        <Route path="/allTheatre" element={<AllTheatres />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/seatSelection" element={<SeatSelection />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/booking-confirmation/:bookingId" element={<BookingConfirmation />} />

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
          <Route path="banners" element={<AdminBanners />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      {!isPanelRoute && <Footer />}
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <CityProvider>
        <AppShell />
      </CityProvider>
    </BrowserRouter>
  )
}

export default App
