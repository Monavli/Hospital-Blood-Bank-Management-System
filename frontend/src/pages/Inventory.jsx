import { useState, useEffect } from 'react';
import api from '../api/api';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Trash2, 
  Edit3,
  Calendar,
  Droplet,
  ArrowUpDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';

const Inventory = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    blood_group: 'A+',
    quantity: 1,
    collection_date: new Date().toISOString().split('T')[0],
    expiry_date: '',
    donor_id: ''
  });

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const { data } = await api.get('/blood');
      setInventory(data);
    } catch (err) {
      toast.error('Failed to fetch inventory');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/blood', formData);
      toast.success('Blood unit added successfully!');
      setShowModal(false);
      fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error adding unit');
    }
  };

  const getStatusColor = (expiryDate) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'text-gray-400 bg-gray-100';
    if (diffDays < 7) return 'text-red-600 bg-red-100';
    if (diffDays < 15) return 'text-orange-600 bg-orange-100';
    return 'text-green-600 bg-green-100';
  };

  const filteredInventory = inventory.filter(item => 
    item.blood_group.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.donor_name && item.donor_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by group or donor..." 
            className="input-field pl-12"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary">
            <Filter size={18} />
            Filter
          </button>
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <Plus size={18} />
            Add Blood Unit
          </button>
        </div>
      </div>

      <div className="glass-card p-0 overflow-hidden border-none shadow-glass">
        <div className="table-container">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="rounded-tl-2xl">Unit ID</th>
                <th>Blood Group</th>
                <th>Quantity</th>
                <th>Collection Date</th>
                <th>Expiry Date</th>
                <th>Donor</th>
                <th>Status</th>
                <th className="rounded-tr-2xl text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInventory.map((unit, i) => (
                <motion.tr 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={unit.unit_id} 
                  className="hover:bg-gray-50/50 group"
                >
                  <td className="font-mono text-xs text-gray-400">#BU-{unit.unit_id}</td>
                  <td>
                    <div className="flex items-center gap-2">
                       <div className="w-8 h-8 rounded-full bg-red-50 text-primary flex items-center justify-center font-black text-xs border border-red-100">
                         {unit.blood_group}
                       </div>
                    </div>
                  </td>
                  <td className="font-bold text-gray-700">{unit.quantity} Units</td>
                  <td className="text-gray-500 text-sm">{new Date(unit.collection_date).toLocaleDateString()}</td>
                  <td className="text-gray-500 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} />
                      {new Date(unit.expiry_date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="text-gray-600 font-medium">{unit.donor_name || 'Anonymous'}</td>
                  <td>
                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase ${getStatusColor(unit.expiry_date)}`}>
                      {new Date(unit.expiry_date) < new Date() ? 'Expired' : 'Available'}
                    </span>
                  </td>
                  <td className="text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-blue-500"><Edit3 size={16} /></button>
                      <button className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {filteredInventory.length === 0 && !loading && (
            <div className="py-20 text-center">
              <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                <Search className="text-gray-300" size={32} />
              </div>
              <p className="text-gray-500 font-medium">No results found for your search.</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Modal */}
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
              className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl p-10 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16"></div>
              
              <h2 className="text-2xl font-bold text-gray-800 mb-2">New Blood Unit</h2>
              <p className="text-gray-500 mb-8">Record a new blood collection in the inventory.</p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Blood Group</label>
                    <select 
                      className="input-field"
                      value={formData.blood_group}
                      onChange={(e) => setFormData({...formData, blood_group: e.target.value})}
                    >
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Quantity (Units)</label>
                    <input 
                      type="number" 
                      className="input-field" 
                      min="1"
                      value={formData.quantity}
                      onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value)})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Collection Date</label>
                    <input 
                      type="date" 
                      className="input-field" 
                      value={formData.collection_date}
                      onChange={(e) => setFormData({...formData, collection_date: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Expiry Date</label>
                    <input 
                      type="date" 
                      className="input-field" 
                      required
                      value={formData.expiry_date}
                      onChange={(e) => setFormData({...formData, expiry_date: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Donor ID (Optional)</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="e.g. 12"
                    value={formData.donor_id}
                    onChange={(e) => setFormData({...formData, donor_id: e.target.value})}
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" className="btn-primary flex-1">Add to Inventory</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Inventory;
