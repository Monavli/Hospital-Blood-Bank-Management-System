import { useState, useEffect } from 'react';
import api from '../api/api';
import { 
  Droplets, 
  Users, 
  Activity, 
  AlertTriangle,
  ArrowUpRight,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/stats/dashboard');
        setStats(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-40 bg-gray-200 animate-pulse rounded-2xl"></div>
      ))}
    </div>
  );

  const COLORS = ['#e53935', '#f44336', '#ef5350', '#e57373', '#ef9a9a', '#ffcdd2', '#ffebee', '#c62828'];

  const summaryCards = [
    { title: 'Total Blood Units', value: stats?.summary.totalBlood, icon: <Droplets className="text-blue-500" />, color: 'bg-blue-50' },
    { title: 'Low Stock Alerts', value: stats?.summary.lowStockCount, icon: <AlertTriangle className="text-orange-500" />, color: 'bg-orange-50' },
    { title: 'Active Requests', value: stats?.summary.activeRequests, icon: <Activity className="text-red-500" />, color: 'bg-red-50' },
    { title: 'Total Donors', value: stats?.summary.totalDonors, icon: <Users className="text-green-500" />, color: 'bg-green-50' },
  ];

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {summaryCards.map((card, i) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={card.title}
            className="glass-card hover:translate-y-[-5px] transition-all cursor-pointer group"
          >
            <div className="flex justify-between items-start">
              <div className={`p-4 rounded-2xl ${card.color} group-hover:scale-110 transition-transform`}>
                {card.icon}
              </div>
              <span className="text-xs font-bold text-green-500 bg-green-50 px-2 py-1 rounded-full flex items-center gap-1">
                <ArrowUpRight size={12} />
                +12%
              </span>
            </div>
            <div className="mt-6">
              <h3 className="text-gray-500 font-medium text-sm">{card.title}</h3>
              <p className="text-3xl font-bold text-gray-800 mt-1">{card.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Inventory Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-2 glass-card min-h-[400px]"
        >
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-bold text-gray-800">Blood Inventory by Group</h3>
            <select className="bg-gray-50 border-none rounded-lg text-sm font-medium px-4 py-2 outline-none">
              <option>All Units</option>
              <option>Expiring Soon</option>
            </select>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.groupStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="blood_group" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                />
                <Bar dataKey="total" fill="#e53935" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Recent Alerts */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-card"
        >
          <h3 className="text-lg font-bold text-gray-800 mb-6">Real-time Alerts</h3>
          <div className="space-y-4">
            {stats?.lowStockDetails.map((alert, i) => (
              <div key={i} className="flex gap-4 p-4 border border-orange-100 bg-orange-50/50 rounded-2xl animate-pulse">
                <div className="p-2 bg-white rounded-xl h-fit">
                  <AlertTriangle className="text-orange-500" size={18} />
                </div>
                <div>
                  <p className="text-sm font-bold text-orange-900">Low Stock: {alert.blood_group}</p>
                  <p className="text-xs text-orange-700 mt-1">Only {alert.total} units remaining in inventory.</p>
                </div>
              </div>
            ))}
            
            {stats?.expiringSoon.map((item, i) => (
              <div key={i} className="flex gap-4 p-4 border border-blue-100 bg-blue-50/50 rounded-2xl">
                <div className="p-2 bg-white rounded-xl h-fit">
                  <Clock className="text-blue-500" size={18} />
                </div>
                <div>
                  <p className="text-sm font-bold text-blue-900">Expiring Soon</p>
                  <p className="text-xs text-blue-700 mt-1">Group {item.blood_group} unit expires on {new Date(item.expiry_date).toLocaleDateString()}.</p>
                </div>
              </div>
            ))}

            {(!stats?.lowStockDetails.length && !stats?.expiringSoon.length) && (
              <div className="text-center py-10">
                <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="text-green-500" size={32} />
                </div>
                <p className="text-gray-500 font-medium">System status clear.</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Bottom Table - Recent Requests */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="glass-card overflow-hidden"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-800">Recent Blood Requests</h3>
          <button className="text-primary font-bold text-sm hover:underline">View All</button>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>Blood Group</th>
                <th>Quantity</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Request Date</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentRequests.map((req) => (
                <tr key={req.request_id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="font-semibold text-gray-800">{req.patient_name}</td>
                  <td>
                    <span className="px-3 py-1 bg-red-100 text-red-600 rounded-full text-xs font-black">
                      {req.blood_group}
                    </span>
                  </td>
                  <td className="text-gray-600 font-medium">{req.quantity} Units</td>
                  <td>
                    <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase ${
                      req.emergency_level === 'critical' ? 'bg-red-500 text-white' :
                      req.emergency_level === 'urgent' ? 'bg-orange-100 text-orange-600' :
                      'bg-green-100 text-green-600'
                    }`}>
                      {req.emergency_level}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                       <div className={`w-2 h-2 rounded-full ${
                         req.status === 'pending' ? 'bg-orange-400' : 
                         req.status === 'fulfilled' ? 'bg-green-500' : 'bg-blue-500'
                       }`}></div>
                       <span className="text-sm text-gray-600 capitalize">{req.status}</span>
                    </div>
                  </td>
                  <td className="text-gray-500 text-sm">
                    {new Date(req.request_date).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
