import React, { useEffect, useState } from 'react';
import { backend } from '../services/mockBackend';
import { User, Reservation, ReservationStatus } from '../types';
import { Users, Mail, Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';

export const TrainersList: React.FC = () => {
    const [trainers, setTrainers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    
    // Modal Details State
    const [selectedTrainer, setSelectedTrainer] = useState<User | null>(null);
    const [trainerReservations, setTrainerReservations] = useState<Reservation[]>([]);
    const [filterStatus, setFilterStatus] = useState<ReservationStatus | 'all'>('all');

    const fetchData = async () => {
        setLoading(true);
        const users = await backend.getUsers();
        setTrainers(users.filter(u => u.role === 'trainer'));
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const openTrainerDetails = async (trainer: User) => {
        setSelectedTrainer(trainer);
        const allRes = await backend.getReservations();
        setTrainerReservations(allRes.filter(r => r.userId === trainer.id).sort((a,b) => b.date.localeCompare(a.date)));
    };

    const getFilteredReservations = () => {
        if (filterStatus === 'all') return trainerReservations;
        return trainerReservations.filter(r => r.status === filterStatus);
    };

    const getStatusBadge = (status: ReservationStatus) => {
        switch(status) {
            case 'confirmed': return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800"><CheckCircle size={10} className="mr-1"/> Confirmée</span>;
            case 'rejected': return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800"><XCircle size={10} className="mr-1"/> Refusée</span>;
            case 'pending': return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800"><Clock size={10} className="mr-1"/> En attente</span>;
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Liste des Formateurs</h1>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-500">Chargement...</div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {trainers.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">Aucun formateur enregistré.</div>
                        ) : (
                            trainers.map(trainer => (
                                <div key={trainer.id} 
                                     onClick={() => openTrainerDetails(trainer)}
                                     className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors group">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-10 h-10 rounded-full bg-ofppt/10 flex items-center justify-center text-ofppt font-bold">
                                            {trainer.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900 group-hover:text-ofppt transition-colors">{trainer.name}</p>
                                            <div className="flex items-center text-sm text-gray-500">
                                                <Mail size={12} className="mr-1" /> {trainer.email}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <span className={`px-2 py-1 text-xs rounded-full ${
                                            trainer.status === 'approved' ? 'bg-green-100 text-green-700' :
                                            trainer.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                                        }`}>
                                            {trainer.status}
                                        </span>
                                        <Users size={18} className="text-gray-400 group-hover:text-gray-600" />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>

            {/* Modal for Trainer Details */}
            {selectedTrainer && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[80vh] flex flex-col shadow-xl">
                        <div className="flex justify-between items-start mb-6 border-b border-gray-100 pb-4">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">{selectedTrainer.name}</h2>
                                <p className="text-gray-500 text-sm">{selectedTrainer.email}</p>
                            </div>
                            <button onClick={() => setSelectedTrainer(null)} className="text-gray-400 hover:text-gray-600">
                                <XCircle size={24} />
                            </button>
                        </div>

                        <div className="flex items-center space-x-2 mb-4">
                            <span className="text-sm font-medium text-gray-700">Filtrer par statut:</span>
                            <select 
                                className="border border-gray-300 rounded-lg text-sm p-1.5 focus:ring-2 focus:ring-ofppt outline-none"
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value as any)}
                            >
                                <option value="all">Tout</option>
                                <option value="confirmed">Confirmée</option>
                                <option value="pending">En attente</option>
                                <option value="rejected">Refusée</option>
                            </select>
                        </div>

                        <div className="flex-1 overflow-y-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 sticky top-0">
                                    <tr>
                                        <th className="p-3 font-semibold text-gray-600">Salle</th>
                                        <th className="p-3 font-semibold text-gray-600">Date</th>
                                        <th className="p-3 font-semibold text-gray-600">Créneau</th>
                                        <th className="p-3 font-semibold text-gray-600">Statut</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {getFilteredReservations().length === 0 ? (
                                        <tr><td colSpan={4} className="p-4 text-center text-gray-400">Aucune réservation.</td></tr>
                                    ) : (
                                        getFilteredReservations().map(res => (
                                            <tr key={res.id}>
                                                <td className="p-3 font-medium text-gray-800">{res.roomName}</td>
                                                <td className="p-3 text-gray-600">{res.date}</td>
                                                <td className="p-3 text-gray-600">{res.startTime} - {res.endTime}</td>
                                                <td className="p-3">{getStatusBadge(res.status || 'confirmed')}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};