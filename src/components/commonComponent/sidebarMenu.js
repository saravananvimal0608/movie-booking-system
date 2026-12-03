import {
  MdDashboard,
  MdLocalMovies,
  MdConfirmationNumber,
  MdPerson,
  MdTheaters,
  MdTv,
  MdPeople,
  MdStorefront,
  MdAddBusiness,
  MdAddToPhotos,
  MdChair,
} from "react-icons/md";

export const MENU_ITEMS = {
  USER: [
    { label: "Dashboard", path: "/", icon: MdDashboard },
    { label: "Movies", path: "/movies", icon: MdLocalMovies },
    { label: "My Bookings", path: "/bookings", icon: MdConfirmationNumber },
    { label: "Profile", path: "/profile", icon: MdPerson },
  ],
  TheatreOwner: [
    { label: "Dashboard", path: "/theatre", icon: MdDashboard },
    { label: "Add Theatre", path: "/theatre/addTheatre", icon: MdAddBusiness },
    { label: "View Theatre", path: "/theatre/viewTheatre", icon: MdTheaters },
    { label: "Add Screens", path: "/theatre/addScreens", icon: MdAddToPhotos },
    { label: "View Screens", path: "/theatre/viewScreen", icon: MdTv },
    { label: "Add Seats", path: "/theatre/addSeats", icon: MdChair },
    { label: "Bookings", path: "/theatre/bookings", icon: MdConfirmationNumber },
  ],
  SUPER_ADMIN: [
    { label: "Dashboard", path: "/admin", icon: MdDashboard },
    { label: "Users", path: "/admin/users", icon: MdPeople },
    { label: "Theatre Owners", path: "/admin/owners", icon: MdStorefront },
    { label: "Add Theatre", path: "/theatre/addTheatre", icon: MdAddBusiness },
    { label: "View Theatre", path: "/theatre/viewTheatre", icon: MdTheaters },
  ],
};

export const ROLE_TITLES = {
  USER: "User Panel",
  TheatreOwner: "Theatre Panel",
  SUPER_ADMIN: "Admin Panel",
};
