import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import FIRAssistant from './pages/FIRAssistant';
import LegalQuery from './pages/LegalQuery';
import CaseSummarizer from './pages/CaseSummarizer';
import VehicleIdentifier from './pages/VehicleIdentifier';
import DutyScheduler from './pages/DutyScheduler';
import SpamDetector from './pages/SpamDetector';
import PoliceDirectory from './components/PoliceDirectory';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/fir" element={<FIRAssistant />} />
          <Route path="/legal" element={<LegalQuery />} />
          <Route path="/case" element={<CaseSummarizer />} />
          <Route path="/vehicle" element={<VehicleIdentifier />} />
          <Route path="/schedule" element={<DutyScheduler />} />
          <Route path="/spam" element={<SpamDetector />} />
          <Route path="/directory" element={<PoliceDirectory />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
