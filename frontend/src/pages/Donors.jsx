import { useState, useEffect } from 'react';
import api from '../api/api';
import { Plus, Search, UserPlus, Phone, Mail, MapPin, Droplets, Calendar, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';

const Donors = () => {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    blood_group: 'A+',
    age: '',
    gender: 'Male',
    address: ''
  });

  useEffect(() => {
    fetchDonors();
  }, []);

  const fetchDonors = async () => {
    try {
      const { data } = await api.get('/donors');
      setDonors(data);
    } catch (err) {
      toast.error('Failed to load donors');
    } finally {
      setLoading(false);
    }
  };

  const validateDonor = () => {
    if (parseInt(formData.age) < 18) {
      toast.error('Donor must be at least 18 years old');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateDonor()) return;

    try {
      await api.post('/donors', formData);
      toast.success('Donor registered successfully!');
      setShowModal(false);
      fetchDonors();
      setFormData({ name: '', phone: '', email: '', blood_group: 'A+', age: '', gender: 'Male', address: '' });
    } catch (err) {
      toast.error('Error adding donor');
    }
  };

  const filteredDonors = donors.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.blood_group.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search donors by name, group or phone..." 
            className="input-field pl-12"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <UserPlus size={18} />
          Add New Donor
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {filteredDonors.map((donor, i) => (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            key={donor.donor_id}
            className="glass-card hover:border-primary/20 transition-all group"
          >
            <div className="flex items-start gap-6">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-red-50 text-primary flex items-center justify-center font-bold text-xl border border-red-100 group-hover:scale-105 transition-transform">
                  {donor.blood_group}
                </div>
                <div className="absolute -bottom-2 -right-2 bg-green-500 w-5 h-5 rounded-full border-2 border-white"></div>
              </div>
              
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{donor.name}</h3>
                    <div className="flex gap-4 mt-1">
                      <span className="text-xs bg-gray-50 text-gray-500 px-2 py-0.5 rounded-md font-semibold uppercase">{donor.gender}</span>
                      <span className="text-xs bg-gray-50 text-gray-500 px-2 py-0.5 rounded-md font-semibold uppercase">{donor.age} Years</span>
                    </div>
                  </div>
                  <button className="text-gray-300 hover:text-red-500 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-y-3 mt-6">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone size={14} className="text-gray-400" />
                    {donor.phone}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail size={14} className="text-gray-400" />
                    {donor.email || 'No email provided'}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 col-span-2">
                    <MapPin size={14} className="text-gray-400 shrink-0" />
                    <span className="truncate">{donor.address || 'Address not listed'}</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-50 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-gray-400" />
                    <span className="text-xs text-gray-400">Last Donation: </span>
                    <span className="text-xs font-bold text-gray-600">
                      {donor.last_donation_date ? new Date(donor.last_donation_date).toLocaleDateString() : 'Never'}
                    </span>
                  </div>
                  <button className="text-xs font-bold text-primary hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors capitalize">
                     Schedule Donation
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[2rem] shadow-2xl p-10"
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Register New Donor</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                    <input 
                      type="text" 
                      required
                      className="input-field" 
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Blood Group</label>
                    <select 
                      className="input-field"
                      value={formData.blood_group}
                      onChange={(e) => setFormData({...formData, blood_group: e.target.value})}
                    >
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Phone Number</label>
                    <input 
                      type="tel" 
                      required
                      className="input-field" 
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                    <input 
                      type="email" 
                      className="input-field" 
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Age</label>
                    <input 
                      type="number" 
                      required
                      className="input-field" 
                      value={formData.age}
                      onChange={(e) => setFormData({...formData, age: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Gender</label>
                    <div className="flex gap-4">
                      {['Male', 'Female', 'Other'].map(g => (
                        <label key={g} className="flex-1">
                          <input 
                            type="radio" 
                            name="gender" 
                            className="sr-only peer"
                            value={g}
                            checked={formData.gender === g}
                            onChange={(e) => setFormData({...formData, gender: e.target.value})}
                          />
                          <div className="text-sm font-medium text-center py-2.5 rounded-xl border border-gray-200 cursor-pointer peer-checked:bg-red-50 peer-checked:border-primary peer-checked:text-primary transition-all">
                            {g}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Residential Address</label>
                  <textarea 
                    className="input-field min-h-[100px] resize-none" 
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" className="btn-primary flex-1">Save Donor</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Donors;
