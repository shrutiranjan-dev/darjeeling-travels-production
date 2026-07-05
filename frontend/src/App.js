import React, { useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AppProvider } from "@/context/AppContext";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import Home from "@/pages/Home";
import Packages from "@/pages/Packages";
import Destinations from "@/pages/Destinations";
import Vehicles from "@/pages/Vehicles";
import Booking from "@/pages/Booking";
import Auth from "@/pages/Auth";
import TouristDashboard from "@/pages/TouristDashboard";
import DriverDashboard from "@/pages/DriverDashboard";
import AdminDashboard from "@/pages/AdminDashboard";
import AIPlanner from "@/pages/AIPlanner";

import DriverKYC from "@/pages/DriverKYC";
import Wallet from "@/pages/Wallet";
import AdminCMS from "@/pages/AdminCMS";
import AdminReview from "@/pages/AdminReview";
import TripShare from "@/pages/TripShare";
import Blog from "@/pages/Blog";
import BlogDetail from "@/pages/BlogDetail";
import BlogCreate from "@/pages/BlogCreate";
import { SOSButton } from "@/components/site/SOSButton";

function App() {
  useEffect(() => {
    // Load Razorpay checkout script (safe if unused)
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.async = true;
    document.body.appendChild(s);
  }, []);

  return (
    <div className="App">
      <AppProvider>
        <BrowserRouter>
          <Navbar/>
          <Routes>
            <Route path="/" element={<Home/>}/>
            <Route path="/packages" element={<Packages/>}/>
            <Route path="/destinations" element={<Destinations/>}/>
            <Route path="/vehicles" element={<Vehicles/>}/>
            <Route path="/ai-planner" element={<AIPlanner/>}/>
            <Route path="/booking" element={<Booking/>}/>
            <Route path="/login" element={<Auth mode="login"/>}/>
            <Route path="/register" element={<Auth mode="register"/>}/>
            <Route path="/me" element={<TouristDashboard/>}/>
            <Route path="/driver" element={<DriverDashboard/>}/>
            <Route path="/driver/kyc" element={<DriverKYC/>}/>
            <Route path="/admin" element={<AdminDashboard/>}/>
            <Route path="/admin/cms" element={<AdminCMS/>}/>
            <Route path="/admin/review" element={<AdminReview/>}/>
            <Route path="/trip/:id" element={<TripShare/>}/>
            <Route path="/wallet" element={<Wallet/>}/>
            <Route path="/blog" element={<Blog/>}/>
            <Route path="/blog/new" element={<BlogCreate/>}/>
            <Route path="/blog/:id" element={<BlogDetail/>}/>
          </Routes>
          <SOSButton/>
          <Footer/>
          <Toaster position="top-center" richColors/>
        </BrowserRouter>
      </AppProvider>
    </div>
  );
}

export default App;
