import { useState, useEffect } from 'react';
import api from '../api/api';
import { Plus, Search, Check, X, AlertCircle, Clock, User, ClipboardList } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';

const Requests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    patient_name: '',
    patient_age: '',
    blood_group: 'A+',
    quantity: 1,
    emergency_level: 'normal',
    notes: ''
  });

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data } = await api.get('/requests');
      setRequests(data || []);
    } catch (err) {
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/requests/${id}/status`, { status });
      toast.success(`Request ${status} successfully`);
      fetchRequests();
    } catch (err) {
      toast.error('Failed to update request');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/requests', { 
        patient_name: formData.patient_name,
        patient_age: formData.patient_age,
        blood_group: formData.blood_group,
        quantity: formData.quantity,
        emergency_level: formData.emergency_level,
        notes: formData.notes
      });
      
      toast.success('Request submitted successfully');
      setShowModal(false);
      fetchRequests();
    } catch (err) {
      toast.error('Error submitting request');
    }
  };

  // Fixed the filtering logic to prevent crashes
  const filteredRequests = (requests || []).filter(req => {
    const name = req.patient_name || '';
    const group = req.blood_group || '';
    return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           group.toLowerCase().includes(searchTerm.toLowerCase());
  });

  if (loading) return <div className="p-8 text-gray-500">Loading requests...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by patient or blood group..." 
            className="input-field pl-12"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <ClipboardList size={18} />
          New Blood Request
        </button>
      </div>

      <div className="space-y-4">
        {filteredRequests.map((req, i) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            key={req.request_id}
            className={`glass-card border-none flex flex-col md:flex-row gap-6 items-center p-8 transition-all ${
              req.emergency_level === 'critical' ? 'bg-red-50/50 ring-1 ring-red-100' : ''
            }`}
          >
            <div className="flex md:flex-col items-center gap-2">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-lg border-2 ${
                req.emergency_level === 'critical' ? 'bg-red-500 text-white border-red-600' : 
                'bg-red-50 text-primary border-red-100'
              }`}>
                {req.blood_group}
              </div>
              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase ${
                req.emergency_level === 'critical' ? 'bg-red-100 text-red-600' : 
                req.emergency_level === 'urgent' ? 'bg-orange-100 text-orange-600' : 
                'bg-gray-100 text-gray-500'
              }`}>
                {req.emergency_level}
              </span>
            </div>

            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-2">
                <h3 className="text-xl font-bold text-gray-800">{req.patient_name || 'Anonymous Patient'}</h3>
                <span className="text-sm bg-gray-100 text-gray-500 px-3 py-1 rounded-full font-medium">#{req.request_id}</span>
              </div>
              <div className="flex flex-wrap justify-center md:justify-start gap-x-6 gap-y-2 text-gray-500 text-sm">
                <div className="flex items-center gap-2"><User size={14}/> {req.patient_ward || 'General'}</div>
                <div className="flex items-center gap-2"><AlertCircle size={14}/> {req.quantity} Units Required</div>
                <div className="flex items-center gap-2"><Clock size={14}/> {new Date(req.request_date).toLocaleString()}</div>
              </div>
              {req.notes && (
                <p className="mt-4 text-sm text-gray-500 bg-gray-50/50 p-4 rounded-xl italic border-l-4 border-gray-200 text-left">
                  "{req.notes}"
                </p>
              )}
            </div>

            <div className="flex gap-3">
              {req.status === 'pending' ? (
                <>
                  <button 
                    onClick={() => handleStatusUpdate(req.request_id, 'approved')}
                    className="p-3 bg-green-500 hover:bg-green-600 text-white rounded-xl shadow-lg shadow-green-200 transition-all"
                    title="Approve"
                  >
                    <Check size={20} />
                  </button>
                  <button 
                    onClick={() => handleStatusUpdate(req.request_id, 'rejected')}
                    className="p-3 bg-red-50 text-red-500 hover:bg-red-100 rounded-xl transition-all"
                    title="Reject"
                  >
                    <X size={20} />
                  </button>
                </>
              ) : (
                <div className={`flex items-center gap-2 px-6 py-2 rounded-xl font-bold uppercase text-xs tracking-wider border ${
                  req.status === 'fulfilled' ? 'bg-green-50 text-green-600 border-green-100' : 
                  req.status === 'approved' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                  'bg-gray-50 text-gray-400 border-gray-200'
                }`}>
                  {req.status === 'fulfilled' && <Check size={14}/>}
                  {req.status}
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {filteredRequests.length === 0 && (
           <div className="py-20 text-center glass-card border-dashed">
              <AlertCircle className="mx-auto text-gray-200 mb-4" size={48} />
              <p className="text-gray-400 font-medium">No blood requests matching your search.</p>
           </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} className="absolute inset-0 bg-black/40 backdrop-blur-sm"/>
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="relative w-full max-w-xl bg-white rounded-[2.5rem] shadow-2xl p-12">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">New Blood Request</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Patient Name</label>
                  <input type="text" required className="input-field" value={formData.patient_name} onChange={(e) => setFormData({...formData, patient_name: e.target.value})}/>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Blood Group</label>
                    <select className="input-field" value={formData.blood_group} onChange={(e) => setFormData({...formData, blood_group: e.target.value})}>
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Quantity</label>
                    <input type="number" required min="1" className="input-field" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value)})}/>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Emergency Level</label>
                  <div className="flex gap-4">
                    {['normal', 'urgent', 'critical'].map(level => (
                      <label key={level} className="flex-1">
                        <input type="radio" name="priority" className="sr-only peer" value={level} checked={formData.emergency_level === level} onChange={(e) => setFormData({...formData, emergency_level: e.target.value})}/>
                        <div className={`text-xs font-black text-center py-3 rounded-xl border border-gray-200 cursor-pointer uppercase peer-checked:text-white ${
                          level === 'critical' ? 'peer-checked:bg-red-500' : level === 'urgent' ? 'peer-checked:bg-orange-500' : 'peer-checked:bg-green-500'
                        }`}>{level}</div>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" className="btn-primary flex-1">Submit</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Requests;
