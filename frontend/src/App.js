import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Shell from "./components/Shell";
import Home from "./pages/Home";
import SponsorTiers from "./pages/SponsorTiers";
import EventFormats from "./pages/EventFormats";
import ROICalculator from "./pages/ROICalculator";
import Matchboard from "./pages/Matchboard";
import { CaseStudies, CaseStudyDetail } from "./pages/CaseStudies";
import Booking from "./pages/Booking";
import Contact from "./pages/Contact";
import { Privacy, CookiePolicy, Terms } from "./pages/Policies";
import CookieBanner from "./components/CookieBanner";

function NotFound() {
  return (
    <div className="oce-container py-32 text-center" data-testid="not-found">
      <span className="oce-eyebrow">404</span>
      <h1 className="oce-h1 mt-3">Page not found</h1>
      <p className="oce-lead mt-4 mx-auto">The page you're looking for does not exist.</p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/sponsor-tiers" element={<SponsorTiers />} />
          <Route path="/event-formats" element={<EventFormats />} />
          <Route path="/roi-calculator" element={<ROICalculator />} />
          <Route path="/matchboard" element={<Matchboard />} />
          <Route path="/case-studies" element={<CaseStudies />} />
          <Route path="/case-study/:id" element={<CaseStudyDetail />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/cookies" element={<CookiePolicy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <CookieBanner />
      </Shell>
    </BrowserRouter>
  );
}

export default App;
