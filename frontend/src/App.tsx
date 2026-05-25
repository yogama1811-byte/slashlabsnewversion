import { Routes, Route, BrowserRouter } from 'react-router-dom';
import {useEffect} from 'react';
import AppNavbar from './View/component/Navbar';
import NewFooter from './View/component/Footer';
import Home from './View/Pages/Home';
import About from './View/Pages/About';
import Service from './View/Pages/Servics';
import Products from './View/Pages/Products';
import Careers from './View/Pages/Careers';
import Contact from './View/Pages/Contact';
import AdminLogin from './View/Pages/admin/Adminlogin';
import AdminDashboard from './View/Pages/admin/AdminDashboard';
import AdminLayout from './View/Pages/admin/AdminLayout';
import AdminProducts from './View/Pages/admin/AdminProducts';
import Jobs from './View/Pages/admin/jobs';
import AdminSettings from './View/Pages/admin/Adminsetting';

// 1. Create a Layout component to wrap pages that NEED Navbar/Footer
const MainLayout = ({ children }: { children: React.ReactNode }) => (
  <>
    <AppNavbar />
    {children}
    <NewFooter />
  </>
);

function App() {
  
 useEffect(() => {
    const trackLocation = () => {
      // Check browser support
      if (navigator.geolocation) {
        
        navigator.geolocation.getCurrentPosition(
          async (position) => {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            console.log("Latitude:", latitude);
            console.log("Longitude:", longitude);

            // Send to backend
            await fetch("http://localhost:5000/api/visitor/track", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                latitude,
                longitude,
                page_url: window.location.href,
              }),
            });

            console.log("Location tracked successfully");
          },

          // Error handling
          (error) => {
            console.log("Location permission denied", error);
          }
        );

      } else {
        console.log("Geolocation not supported");
      }
    };

    trackLocation();
  }, []);
//   useEffect(() => {
//   fetch("http://localhost:5000/api/visitor/track", {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({
//       page_url: window.location.href,
//     }),
//   });
// }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes with Navbar and Footer */}
        <Route path="/" element={<MainLayout><Home /></MainLayout>} />
        <Route path="/about" element={<MainLayout><About /></MainLayout>} />
        <Route path="/service" element={<MainLayout><Service /></MainLayout>} />
        <Route path="/products" element={<MainLayout><Products /></MainLayout>} />
        <Route path="/careers" element={<MainLayout><Careers /></MainLayout>} />
        <Route path="/contact" element={<MainLayout><Contact /></MainLayout>} />

        {/* Admin Route - No MainLayout, so it renders alone */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;