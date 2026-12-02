import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import EventsList from './components/EventsList';
import ProtectedRoute from './components/ProtectedRoute';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import './App.css';

const Login = lazy(() => import('./components/Login'));
const Signup = lazy(() => import('./components/Signup'));
const EventDetails = lazy(() => import('./components/EventDetails'));
const CreateEvent = lazy(() => import('./components/CreateEvent'));
const EditEvent = lazy(() => import('./components/EditEvent'));
const Footer = lazy(() => import('./components/Footer'));
const ContactUs = lazy(() => import('./components/ContactUs'));
const AboutUs = lazy(() => import('./components/AboutUs'));
const Profile = lazy(() => import('./components/Profile'));

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <div className="App">
            <Navbar />
            <Suspense fallback={<div className="text-center mt-8 text-zinc-400">Loading...</div>}>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/" element={<EventsList />} />
                <Route path="/events/:id" element={<EventDetails />} />
                <Route
                  path="/create-event"
                  element={
                    <ProtectedRoute>
                      <CreateEvent />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/edit-event/:id"
                  element={
                    <ProtectedRoute>
                      <EditEvent />
                    </ProtectedRoute>
                  }
                />
                <Route path="/footer" element={<Footer />} />
                <Route path="/Contact Us" element={<ContactUs />} />
                <Route path="/About Us" element={<AboutUs />} />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </Suspense>
          </div>
        </Router>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
