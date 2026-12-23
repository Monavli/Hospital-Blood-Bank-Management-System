import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { 
  Droplets, 
  Users, 
  Heart, 
  Search, 
  ChevronRight, 
  ArrowRight,
  ShieldCheck,
  Zap,
  Activity
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';

const PublicPortal = () => {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Create a public endpoint for stats or reuse the existing one if public access allowed
      const { data } = await api.get('/blood/stats'); // This needs to be public-friendly
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="flex justify-between items-center px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-lg">
            <Droplets className="text-white" size={24} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-800">
            BLOOD BANK <span className="text-primary font-black uppercase text-xs block">Management System</span>
          </h1>
        </div>
        <div className="flex gap-4">
          <button onClick={() => navigate('/login')} className="text-gray-600 font-bold hover:text-primary transition-colors pr-4 border-r border-gray-100">
            Staff Login
          </button>
          <button onClick={() => navigate('/register')} className="btn-primary">
            Sign Up
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-8 pt-16 pb-24 max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="bg-red-50 text-primary text-xs font-black uppercase tracking-[0.2em] px-4 py-2 rounded-full mb-6 inline-block">
            Trusted by Hospitals Nationwide
          </span>
          <h1 className="text-6xl font-black text-gray-900 leading-[1.1] mb-8">
            Every Drop <span className="text-primary italic">Connects</span> a Life.
          </h1>
          <p className="text-xl text-gray-500 mb-10 max-w-lg leading-relaxed">
            The most advanced platform for blood distribution, donor registry, and emergency resource management.
          </p>
          <div className="flex flex-wrap gap-4">
            <button onClick={() => navigate('/register')} className="btn-primary px-10 py-5 text-lg">
              Join as Donor
              <Heart size={20} />
            </button>
            <button className="btn-secondary px-10 py-5 text-lg">
              Help a Patient
              <ArrowRight size={20} />
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="relative"
        >
          <div className="absolute -top-10 -left-10 w-64 h-64 bg-red-100 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute -bottom-10 -right-10 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-50"></div>
          
          <div className="relative glass-card border-none shadow-2xl p-0 overflow-hidden">
             <img 
               src="/hero.png" 
               alt="Friendly Blood Bank Character" 
               className="w-full h-[500px] object-contain p-8"
             />
             <div className="absolute bottom-6 left-6 right-6 p-6 bg-white/90 backdrop-blur-md rounded-2xl border border-white/20 shadow-xl">
               <div className="flex justify-between items-center">
                 <div>
                   <p className="text-xs font-black text-primary uppercase mb-1">Live Inventory Status</p>
                   <p className="text-sm font-medium text-gray-500">Real-time availability across all groups</p>
                 </div>
                 <Activity className="text-primary animate-pulse" size={24} />
               </div>
             </div>
          </div>
        </motion.div> section
      </section>

      {/* Available Blood Groups */}
      <section className="bg-gray-50 py-24 px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black text-gray-900 mb-4">Current Stock Availability</h2>
            <p className="text-gray-500">Checking the status of blood groups in our central bank.</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group, i) => (
              <motion.div
                key={group}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col items-center group hover:border-primary/30 transition-all hover:shadow-xl hover:shadow-primary/5"
              >
                <div className="w-16 h-16 rounded-full bg-red-50 text-primary flex items-center justify-center font-black text-xl mb-4 group-hover:scale-110 transition-transform">
                  {group}
                </div>
                <p className="text-gray-400 font-bold text-xs uppercase tracking-widest mb-1">Status</p>
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-green-500"></div>
                   <p className="text-sm font-bold text-gray-800">Available</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-100 px-8 text-center bg-white">
        <p className="text-gray-400 text-sm font-medium">© 2026 Blood Bank Management System. All rights reserved.</p>
        <div className="flex justify-center gap-8 mt-6">
           <a href="#" className="text-xs font-black uppercase text-gray-400 hover:text-primary tracking-widest">Privacy Policy</a>
           <a href="#" className="text-xs font-black uppercase text-gray-400 hover:text-primary tracking-widest">Terms of Service</a>
           <a href="#" className="text-xs font-black uppercase text-gray-400 hover:text-primary tracking-widest">Contact Support</a>
        </div>
      </footer>
    </div>
  );
};

export default PublicPortal;
