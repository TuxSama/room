import React, { useEffect, useState } from 'react';
import { backend } from '../services/mockBackend';
import { User, Room, Reservation } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Download, CheckCircle, XCircle, UserPlus, Users, DoorOpen, CalendarClock, CalendarCheck } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState({ 
      trainers: 0, 
      rooms: 0, 
      pendingRes: 0, 
      confirmedRes: 0 
  });
  const [pendingTrainers, setPendingTrainers] = useState<User[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);

  const refreshData = async () => {
    const users = await backend.getUsers();
    const rooms = await backend.getRooms();
    const reservations = await backend.getReservations();

    setStats({
      trainers: users.filter(u => u.role === 'trainer').length,
      rooms: rooms.length,
      pendingRes: reservations.filter(r => r.status === 'pending').length,
      confirmedRes: reservations.filter(r => r.status === 'confirmed').length
    });

    setPendingTrainers(users.filter(u => u.status === 'pending'));

    // Prepare chart data (Reservations per Room)
    const roomCounts = rooms.map(room => {
        const count = reservations.filter(r => r.roomId === room.id && r.status === 'confirmed').length;
        return { name: room.name.split('(')[0], count };
    });
    setChartData(roomCounts);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleApprove = async (id: string, approve: boolean) => {
      await backend.updateUserStatus(id, approve ? 'approved' : 'rejected');
      refreshData();
  };

  const downloadReport = (type: 'users' | 'rooms' | 'reservations') => {
      const csvUrl = backend.exportData(type);
      const link = document.createElement('a');
      link.href = csvUrl;
      link.download = `ofppt_${type}_report.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const StatCard = ({ title, value, icon: Icon, colorClass }: any) => (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
              <div className="text-gray-500 text-sm font-medium uppercase tracking-wider">{title}</div>
              <div className={`text-3xl font-bold mt-2 ${colorClass}`}>{value}</div>
          </div>
          <div className={`p-3 rounded-full bg-opacity-10 ${colorClass.replace('text', 'bg')}`}>
              <Icon size={24} className={colorClass} />
          </div>
      </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Tableau de Bord Directeur</h1>
        <div className="flex space-x-2">
            <button onClick={() => downloadReport('users')} className="flex items-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors shadow-sm">
                <Download size={14} /> <span>Users.xlsx</span>
            </button>
            <button onClick={() => downloadReport('reservations')} className="flex items-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors shadow-sm">
                <Download size={14} /> <span>Reservations.xlsx</span>
            </button>
        </div>
      </div>

      {/* Stats Cards - Feature 4 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Formateurs" value={stats.trainers} icon={Users} colorClass="text-blue-600" />
        <StatCard title="Salles" value={stats.rooms} icon={DoorOpen} colorClass="text-gray-600" />
        <StatCard title="Rés. en Attente" value={stats.pendingRes} icon={CalendarClock} colorClass="text-yellow-600" />
        <StatCard title="Rés. Confirmées" value={stats.confirmedRes} icon={CalendarCheck} colorClass="text-ofppt" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending User Approvals */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col h-full">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center border-b border-gray-100 pb-3">
                <UserPlus size={20} className="mr-2 text-ofppt" />
                Validations Comptes
            </h3>
            {pendingTrainers.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-8">
                    <CheckCircle size={40} className="mb-2 opacity-20" />
                    <p>Aucun formateur en attente</p>
                </div>
            ) : (
                <div className="space-y-4 overflow-y-auto max-h-[300px]">
                    {pendingTrainers.map(trainer => (
                        <div key={trainer.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div>
                                <div className="font-medium text-gray-900">{trainer.name}</div>
                                <div className="text-sm text-gray-500">{trainer.email}</div>
                            </div>
                            <div className="flex space-x-2">
                                <button onClick={() => handleApprove(trainer.id, true)} className="p-2 text-green-600 hover:bg-green-100 rounded-full transition-colors" title="Approuver">
                                    <CheckCircle size={20} />
                                </button>
                                <button onClick={() => handleApprove(trainer.id, false)} className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors" title="Rejeter">
                                    <XCircle size={20} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>

        {/* Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col h-full">
            <h3 className="font-bold text-gray-800 mb-4 border-b border-gray-100 pb-3">Occupations Confirmées</h3>
            <div className="flex-1 min-h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12}} interval={0} />
                        <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                        <Bar dataKey="count" fill="#2c8f2c" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>
    </div>
  );
};