import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, MessageSquare, FileSearch, Car, Calendar, Shield, Users, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = () => {
  const features = [
    {
      icon: <FileText className="w-12 h-12" />,
      title: 'AI FIR Assistant',
      description: 'Voice-to-text FIR generation with AI-powered templates',
      path: '/fir',
      color: 'bg-blue-500',
    },
    {
      icon: <MessageSquare className="w-12 h-12" />,
      title: 'Legal Query Assistant',
      description: 'Ask legal questions and get IPC section recommendations',
      path: '/legal',
      color: 'bg-purple-500',
    },
    {
      icon: <FileSearch className="w-12 h-12" />,
      title: 'Case Summarizer',
      description: 'AI-powered analysis of case documents and evidence',
      path: '/case',
      color: 'bg-green-500',
    },
    {
      icon: <Car className="w-12 h-12" />,
      title: 'Vehicle Identifier',
      description: 'OCR-based number plate recognition and owner lookup',
      path: '/vehicle',
      color: 'bg-orange-500',
    },
    {
      icon: <Calendar className="w-12 h-12" />,
      title: 'Duty Scheduler',
      description: 'AI-optimized officer scheduling and roster management',
      path: '/schedule',
      color: 'bg-red-500',
    },
    {
      icon: <Shield className="w-12 h-12" />,
      title: 'Email Spam Detector',
      description: 'AI-powered spam and phishing detection for law enforcement',
      path: '/spam',
      color: 'bg-indigo-500',
    },
    {
      icon: <Users className="w-12 h-12" />,
      title: 'Police Directory',
      description: 'Search and find police stations, officers, and contact information',
      path: '/directory',
      color: 'bg-teal-500',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.6 }}
  className="text-white"
  style={{
    backgroundImage: "url('/WhatsApp Image 2025-11-24 at 09.00.40.jpeg')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    height: "700px",
  }}
>
        <div className="w-full h-full bg-black/40 flex items-center justify-center text-center px-4">
    <div>
      <h1 className="text-5xl font-bold mb-6">Police AI Assistant Platform</h1>
      <p className="text-xl mb-8 max-w-3xl mx-auto">
        Empowering Indian Police departments with cutting-edge AI technology for efficient law enforcement
      </p>
      <Link
        to="/fir"
        className="inline-flex items-center bg-white text-primary px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-200 shadow-lg"
      >
        Get Started
        <ArrowRight className="ml-2 w-5 h-5" />
      </Link>
    </div>
  </div>
</motion.div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-4xl font-bold text-center mb-12"
        >
          AI-Powered Features
        </motion.h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.path}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
            >
              <Link to={feature.path} className="block h-full">
                <div className="card h-full hover:scale-105 transition-transform duration-200">
                  <div className={`${feature.color} text-white w-16 h-16 rounded-lg flex items-center justify-center mb-4`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-gray-600 mb-4">{feature.description}</p>
                  <div className="flex items-center text-primary font-semibold">
                    Try it now
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-5xl font-bold text-primary mb-2">7+</div>
              <div className="text-xl text-gray-600">AI Features</div>
            </div>
            <div>
              <div className="text-5xl font-bold text-primary mb-2">24/7</div>
              <div className="text-xl text-gray-600">Availability</div>
            </div>
            <div>
              <div className="text-5xl font-bold text-primary mb-2">100%</div>
              <div className="text-xl text-gray-600">Secure</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
