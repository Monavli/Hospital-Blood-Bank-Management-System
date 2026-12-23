import { useState, useEffect } from 'react';
import api from '../api/api';
import { Truck, Check, Search, AlertCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';

const Distribute = () => {
  const [approvedRequests, setApprovedRequests] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [reqData, invData] = await Promise.all([
        api.get('/requests'),
        api.get('/blood')
      ]);
      setApprovedRequests((reqData.data || []).filter(r => r.status === 'approved'));
      setInventory((invData.data || []).filter(u => u.status === 'available' && new Date(u.expiry_date) > new Date()));
    } catch (err) {
      toast.error('Failed to load distribution data');
    } finally {
      setLoading(false);
    }
  };

  const handleIssue = async () => {
    if (!selectedRequest || !selectedUnit) {
      return toast.warning('Select both a request and a blood unit');
    }

    try {
      await api.post('/issues', {
        request_id: selectedRequest.request_id,
        unit_id: selectedUnit.unit_id,
        quantity: quantity
      });
      toast.success('Blood unit issued successfully!');
      setSelectedRequest(null);
      setSelectedUnit(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error issuing blood');
    }
  };

  if (loading) return <div className="p-8 text-gray-500">Loading distribution system...</div>;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Step 1: Select Approved Request */}
        <div className="glass-card">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-red-100 text-primary flex items-center justify-center text-sm">1</span>
            Select Approved Request
          </h3>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
            {approvedRequests.map(req => (
              <div 
                key={req.request_id}
                onClick={() => {
                  setSelectedRequest(req);
                  setSelectedUnit(null); 
                }}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                  selectedRequest?.request_id === req.request_id ? 'border-primary bg-red-50/50' : 'border-gray-50 bg-gray-50/30'
                }`}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white text-primary flex items-center justify-center font-bold border border-red-100">
                      {req.blood_group}
                    </div>
                    <div>
                      <p className="font-bold text-gray-800 uppercase tracking-tight">{req.patient_name || 'Anonymous'}</p>
                      <p className="text-xs text-gray-500">{req.quantity} Units Required</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-lg ${
                    req.emergency_level === 'critical' ? 'bg-red-500 text-white' : 'bg-orange-100 text-orange-600'
                  }`}>
                    {req.emergency_level}
                  </span>
                </div>
              </div>
            ))}
            {approvedRequests.length === 0 && (
              <div className="text-center py-10 text-gray-400">No approved requests waiting.</div>
            )}
          </div>
        </div>

        {/* Step 2: Select Compatible Unit */}
        <div className={`glass-card transition-opacity ${!selectedRequest ? 'opacity-50 pointer-events-none' : ''}`}>
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-red-100 text-primary flex items-center justify-center text-sm">2</span>
            Match Compatible Unit
          </h3>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
            {inventory
              .filter(unit => unit.blood_group === selectedRequest?.blood_group)
              .map(unit => (
                <div 
                  key={unit.unit_id}
                  onClick={() => setSelectedUnit(unit)}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    selectedUnit?.unit_id === unit.unit_id ? 'border-primary bg-red-50/50' : 'border-gray-50 bg-gray-50/30'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-bold text-gray-800">Unit ID: #BU-{unit.unit_id}</p>
                      <p className="text-xs text-gray-500">Collected: {new Date(unit.collection_date).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-800">{unit.quantity} Units</p>
                      <p className={`text-[10px] font-bold uppercase ${
                        new Date(unit.expiry_date) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) ? 'text-red-500' : 'text-green-500'
                      }`}>
                        Exp: {new Date(unit.expiry_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            {selectedRequest && inventory.filter(u => u.blood_group === selectedRequest.blood_group).length === 0 && (
              <div className="text-center py-10 bg-red-50 rounded-2xl border border-red-100 text-red-600 flex flex-col items-center">
                <AlertCircle className="mb-2" />
                <p className="font-bold">No Compatible Units!</p>
                <p className="text-xs mt-1">Order stock for group {selectedRequest.blood_group}</p>
              </div>
            )}
            {!selectedRequest && <div className="text-center py-10 text-gray-400">Select a request first.</div>}
          </div>
        </div>
      </div>

      {/* Confirmation Area */}
      <AnimatePresence>
        {selectedRequest && selectedUnit && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-gray-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl shadow-gray-400"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/10 rounded-full blur-3xl"></div>
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="flex items-center gap-8">
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center font-black text-2xl shadow-lg shadow-red-500/40">
                    {selectedRequest.blood_group}
                  </div>
                  <span className="text-xs text-gray-400 mt-2 font-bold uppercase">Blood Group</span>
                </div>
                
                <div className="h-10 w-[1px] bg-gray-700 hidden md:block"></div>

                <div>
                  <h4 className="text-2xl font-bold">{selectedRequest.patient_name || 'Anonymous'}</h4>
                  <p className="text-gray-400">Matching Unit #BU-{selectedUnit.unit_id} ({selectedUnit.quantity} avail.)</p>
                </div>
              </div>

              <div className="flex items-center gap-6 w-full md:w-auto">
                <div className="flex-1 md:w-32">
                  <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Quantity (Units)</label>
                  <input 
                    type="number" 
                    max={Math.min(selectedRequest.quantity, selectedUnit.quantity)}
                    min="1"
                    className="w-full bg-gray-800 border-none rounded-xl px-4 py-3 text-white focus:ring-1 focus:ring-red-500 font-bold"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value))}
                  />
                </div>
                <button 
                  onClick={handleIssue}
                  className="btn-primary flex-1 md:flex-none h-[52px] mt-6 px-10 text-lg hover:scale-105"
                >
                  Confirm Issue
                  <Truck size={20} />
                </button>
              </div>
            </div>
            
            <div className="mt-8 flex items-center gap-4 bg-gray-800/50 p-4 rounded-2xl text-xs text-gray-400 border border-gray-700">
               <Info className="text-blue-400" size={16} />
               This action will deduct {quantity} unit(s) from inventory and mark request #{selectedRequest.request_id} as fulfilled. 
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Distribute;
