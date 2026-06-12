import React from 'react';
import { Link } from 'react-router-dom';
import { Car, MapPin, Sparkles, TrendingUp, ShieldCheck, ArrowRight } from 'lucide-react';

const Home = () => {
  return (
    <div className="bg-white dark:bg-gray-950 text-gray-900 dark:text-white transition-colors duration-200">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-center">
            
            {/* Left Content */}
            <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left">
              <span className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50 mb-6">
                <Sparkles className="h-3.5 w-3.5" />
                <span>AI-Powered Pricing & Live GPS Tracking</span>
              </span>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                Rent the perfect ride, <br />
                <span className="bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-300">
                  optimized by AI.
                </span>
              </h1>
              
              <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
                Explore an extensive collection of cars, bikes, SUVs, and scooters. Experience dynamic AI pricing based on demand and location, combined with real-time GPS tracking on your bookings.
              </p>
              
              <div className="mt-8 flex flex-col sm:flex-row sm:justify-center lg:justify-start gap-4">
                <Link
                  to="/vehicles"
                  className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all duration-200"
                >
                  Browse Vehicles
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 dark:border-gray-800 text-base font-semibold rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900 transition-all duration-200"
                >
                  Register Account
                </Link>
              </div>
            </div>

            {/* Right Image/Mockup */}
            <div className="mt-12 lg:mt-0 lg:col-span-6 relative flex justify-center">
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/25 to-violet-500/20 rounded-3xl filter blur-3xl opacity-30"></div>
              <img
                src="https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&q=80"
                alt="Premium Rental Car Mockup"
                className="relative rounded-2xl shadow-2xl border border-gray-200/50 dark:border-gray-800/50 max-h-[400px] object-cover w-full max-w-[550px]"
              />
            </div>

          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="py-20 bg-gray-50/50 dark:bg-gray-900/30 border-y border-gray-100 dark:border-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white sm:text-4xl">
              Modern Features Built For You
            </h2>
            <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
              This system includes academic-level architecture utilizing contemporary technology practices.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Feature 1 */}
            <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl text-indigo-600 dark:text-indigo-400 inline-block">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">AI Price Prediction</h3>
              <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm">
                Trains a Python Scikit-Learn Linear Regression model to suggest and predict rental costs based on demand levels, location, and vehicle type.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl text-emerald-600 dark:text-emerald-400 inline-block">
                <MapPin className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">Live Tracking Simulator</h3>
              <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm">
                Utilizes Leaflet open-source maps to show current vehicle location, starting point, and animated route progress for active rental bookings.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 shadow-sm">
              <div className="p-3 bg-purple-50 dark:bg-purple-950/40 rounded-xl text-purple-600 dark:text-purple-400 inline-block">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">Role-Based Dashboard</h3>
              <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm">
                Fully functional portals for both Customers (renting/browsing) and Vehicle Owners (adding listings, managing bookings, tracking income).
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Info Stats Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">100%</div>
              <div className="mt-2 text-gray-500 dark:text-gray-400 font-medium">Free Maps (Leaflet)</div>
            </div>
            <div>
              <div className="text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">Node/Python</div>
              <div className="mt-2 text-gray-500 dark:text-gray-400 font-medium">Dual Service Backend</div>
            </div>
            <div>
              <div className="text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">JWT</div>
              <div className="mt-2 text-gray-500 dark:text-gray-400 font-medium">Secure Authentication</div>
            </div>
            <div>
              <div className="text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">Tailwind</div>
              <div className="mt-2 text-gray-500 dark:text-gray-400 font-medium">Responsive Layouts</div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
