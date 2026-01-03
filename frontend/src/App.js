import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import LandingPage from "@/pages/LandingPage";
import CareerFormPage from "@/pages/CareerFormPage";
import PaymentPage from "@/pages/PaymentPage";
import ResultsPage from "@/pages/ResultsPage";

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/career-form" element={<CareerFormPage />} />
        <Route path="/payment/:submissionId" element={<PaymentPage />} />
        <Route path="/results/:submissionId" element={<ResultsPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
