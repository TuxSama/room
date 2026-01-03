import React, { useEffect, useState } from 'react';
import { backend } from '../services/mockBackend';
import { Reservation, User, ReservationStatus } from '../types';
import { Trash, Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';

interface Props {
    user: User;
}

export const ReservationsList: React.FC<Props> = ({ user }) => {
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchRes = async () => {
        setLoading(true);
        const all = await backend.getReservations();
        // Sort by date (newest first)
        all.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        if (user.role === 'admin') {
            setReservations(all);
        } else {
            setReservations(all.filter(r => r.userId === user.id));
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchRes();
    }, [user]);

    const handleCancel = async (id: string) => {
        if(confirm(user.role === 'admin' ? "En tant qu'Admin, vous allez supprimer cette réservation. Continuer ?" : "Annuler votre réservation ?")) {
            await backend.cancelReservation(id);
            fetchRes();
        }
    };

    const handleStatusUpdate = async (id: string, status: ReservationStatus) => {
        await backend.updateReservationStatus(id, status);
        fetchRes();
    };

    const getStatusBadge = (status: ReservationStatus) => {
        switch(status) {
            case 'confirmed': return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><CheckCircle size={12} className="mr-1"/> Confirmée</span>;
            case 'rejected': return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800"><XCircle size={12} className="mr-1"/> Refusée</span>;
            case 'pending': return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"><Clock size={12} className="mr-1"/> En attente</span>;
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">
                {user.role === 'admin' ? 'Gestion des Réservations' : 'Mes Réservations'}
            </h1>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-500">Chargement...</div>
                ) : (
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="p-4 text-sm font-semibold text-gray-600">Salle</th>
                                {user.role === 'admin' && <th className="p-4 text-sm font-semibold text-gray-600">Formateur</th>}
                                <th className="p-4 text-sm font-semibold text-gray-600">Date</th>
                                <th className="p-4 text-sm font-semibold text-gray-600">Créneau</th>
                                <th className="p-4 text-sm font-semibold text-gray-600">Statut</th>
                                <th className="p-4 text-sm font-semibold text-gray-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {reservations.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-400">Aucune réservation trouvée.</td>
                                </tr>
                            ) : (
                                reservations.map(res => (
                                    <tr key={res.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4 font-medium text-gray-900">{res.roomName}</td>
                                        {user.role === 'admin' && <td className="p-4 text-gray-600">{res.userName}</td>}
                                        <td className="p-4 text-gray-600 flex items-center">
                                            <Calendar size={14} className="mr-2 text-ofppt" />
                                            {res.date}
                                        </td>
                                        <td className="p-4 text-gray-600">{res.startTime} - {res.endTime}</td>
                                        <td className="p-4">
                                            {getStatusBadge(res.status || 'confirmed')}
                                        </td>
                                        <td className="p-4 flex items-center space-x-2">
                                            {user.role === 'admin' && res.status === 'pending' && (
                                                <>
                                                    <button onClick={() => handleStatusUpdate(res.id, 'confirmed')} className="p-1.5 text-green-600 hover:bg-green-100 rounded" title="Approuver">
                                                        <CheckCircle size={18} />
                                                    </button>
                                                    <button onClick={() => handleStatusUpdate(res.id, 'rejected')} className="p-1.5 text-red-600 hover:bg-red-100 rounded" title="Refuser">
                                                        <XCircle size={18} />
                                                    </button>
                                                    <div className="w-px h-4 bg-gray-300 mx-1"></div>
                                                </>
                                            )}
                                            <button onClick={() => handleCancel(res.id)} className="text-gray-400 hover:text-red-600 transition-colors" title="Supprimer">
                                                <Trash size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};