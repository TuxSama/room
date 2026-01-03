import React, { useEffect, useState } from 'react';
import { backend } from '../services/mockBackend';
import { Room, User } from '../types';
import { Plus, Trash2, CalendarPlus, AlertTriangle, Edit } from 'lucide-react';

interface RoomsProps {
    user: User;
}

export const Rooms: React.FC<RoomsProps> = ({ user }) => {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);
    
    // Create/Edit Room Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentRoom, setCurrentRoom] = useState<Room>({ id: '', name: '', capacity: 20, status: 'available' });

    // Reservation Modal State
    const [reserveModalOpen, setReserveModalOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
    const [resDate, setResDate] = useState('');
    const [resStart, setResStart] = useState('');
    const [resEnd, setResEnd] = useState('');
    const [message, setMessage] = useState<{type: 'success'|'error', text: string} | null>(null);

    const fetchRooms = async () => {
        setLoading(true);
        const data = await backend.getRooms();
        setRooms(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchRooms();
    }, []);

    const openCreateModal = () => {
        setEditMode(false);
        setCurrentRoom({ id: '', name: '', capacity: 20, status: 'available' });
        setIsModalOpen(true);
    };

    const openEditModal = (room: Room) => {
        setEditMode(true);
        setCurrentRoom({ ...room });
        setIsModalOpen(true);
    };

    const handleSaveRoom = async (e: React.FormEvent) => {
        e.preventDefault();
        await backend.saveRoom(currentRoom);
        setIsModalOpen(false);
        fetchRooms();
    };

    const handleDeleteRoom = async (id: string) => {
        if(confirm('Êtes-vous sûr de vouloir supprimer cette salle ?')) {
            await backend.deleteRoom(id);
            fetchRooms();
        }
    };

    const handleReserve = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!selectedRoom) return;

        // Validation
        if (resStart >= resEnd) {
            setMessage({ type: 'error', text: 'L\'heure de fin doit être après l\'heure de début.' });
            return;
        }

        // If admin, auto-confirm. If trainer, pending.
        const initialStatus = user.role === 'admin' ? 'confirmed' : 'pending';

        const res = await backend.createReservation({
            roomId: selectedRoom.id,
            roomName: selectedRoom.name,
            userId: user.id,
            userName: user.name,
            date: resDate,
            startTime: resStart,
            endTime: resEnd,
            status: initialStatus
        });

        if(res.success) {
            setMessage({ type: 'success', text: user.role === 'admin' ? 'Réservation confirmée!' : 'Demande envoyée (en attente).' });
            setTimeout(() => {
                setReserveModalOpen(false);
                setMessage(null);
            }, 1500);
        } else {
            setMessage({ type: 'error', text: res.error || 'Erreur' });
        }
    };

    const requestNotification = (roomName: string) => {
        alert(`Vous serez notifié quand la salle ${roomName} sera libre.`);
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">
                    {user.role === 'admin' ? 'Gestion des Salles' : 'Salles Disponibles'}
                </h1>
                {user.role === 'admin' && (
                    <button onClick={openCreateModal} className="bg-ofppt text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-ofppt-dark transition-colors">
                        <Plus size={18} /> <span>Ajouter une salle</span>
                    </button>
                )}
            </div>

            {loading ? (
                <div className="text-center py-10">Chargement...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {rooms.map(room => (
                        <div key={room.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                            <div className={`h-2 w-full ${room.status === 'available' ? 'bg-green-500' : 'bg-red-500'}`} />
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="font-bold text-lg text-gray-800">{room.name}</h3>
                                    <span className={`px-2 py-1 text-xs rounded-full uppercase font-medium ${
                                        room.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                    }`}>
                                        {room.status === 'available' ? 'Disponible' : 'Indisponible'}
                                    </span>
                                </div>
                                <div className="text-sm text-gray-500 mb-6 space-y-1">
                                    <p>Capacité: {room.capacity} personnes</p>
                                    {room.availableFrom && (
                                        <p className="text-orange-600">Dispo à partir du: {room.availableFrom}</p>
                                    )}
                                </div>

                                {user.role === 'admin' ? (
                                    <div className="flex space-x-2 mt-4 pt-4 border-t border-gray-50">
                                        <button onClick={() => openEditModal(room)} className="flex-1 text-blue-600 bg-blue-50 py-2 rounded text-sm hover:bg-blue-100 flex justify-center items-center transition-colors">
                                            <Edit size={16} className="mr-2" /> Modifier
                                        </button>
                                        <button onClick={() => handleDeleteRoom(room.id)} className="flex-1 text-red-600 bg-red-50 py-2 rounded text-sm hover:bg-red-100 flex justify-center items-center transition-colors">
                                            <Trash2 size={16} className="mr-2" /> Supprimer
                                        </button>
                                    </div>
                                ) : (
                                    <div className="mt-4">
                                        {room.status === 'available' ? (
                                            <button 
                                                onClick={() => { setSelectedRoom(room); setReserveModalOpen(true); setMessage(null); }}
                                                className="w-full bg-ofppt text-white py-2 rounded-lg text-sm hover:bg-ofppt-dark flex justify-center items-center transition-colors"
                                            >
                                                <CalendarPlus size={16} className="mr-2" /> Réserver
                                            </button>
                                        ) : (
                                            <button 
                                                onClick={() => requestNotification(room.name)}
                                                className="w-full border border-gray-300 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50 flex justify-center items-center transition-colors"
                                            >
                                                <AlertTriangle size={16} className="mr-2" /> M'alerter si dispo
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create/Edit Room Modal (Admin) */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl animate-fade-in">
                        <h2 className="text-xl font-bold mb-4">{editMode ? 'Modifier la Salle' : 'Nouvelle Salle'}</h2>
                        <form onSubmit={handleSaveRoom} className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Nom</label>
                                <input type="text" className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-ofppt outline-none" required value={currentRoom.name} onChange={e => setCurrentRoom({...currentRoom, name: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Capacité</label>
                                <input type="number" className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-ofppt outline-none" required value={currentRoom.capacity} onChange={e => setCurrentRoom({...currentRoom, capacity: parseInt(e.target.value)})} />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Statut</label>
                                <select className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-ofppt outline-none" value={currentRoom.status} onChange={e => setCurrentRoom({...currentRoom, status: e.target.value as any})}>
                                    <option value="available">Disponible</option>
                                    <option value="maintenance">Maintenance</option>
                                    <option value="occupied">Occupée</option>
                                </select>
                            </div>
                            {currentRoom.status !== 'available' && (
                                <div>
                                    <label className="block text-sm text-gray-600 mb-1">Disponible à partir du</label>
                                    <input type="date" className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-ofppt outline-none" value={currentRoom.availableFrom || ''} onChange={e => setCurrentRoom({...currentRoom, availableFrom: e.target.value})} />
                                </div>
                            )}

                            <div className="flex justify-end space-x-2 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Annuler</button>
                                <button type="submit" className="px-4 py-2 bg-ofppt text-white rounded hover:bg-ofppt-dark">Enregistrer</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Reserve Modal (Trainer) */}
            {reserveModalOpen && selectedRoom && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
                        <h2 className="text-xl font-bold mb-2">Réserver {selectedRoom.name}</h2>
                        
                        {message && (
                            <div className={`p-3 rounded mb-4 text-sm flex items-center ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {message.text}
                            </div>
                        )}

                        <form onSubmit={handleReserve} className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-600">Date</label>
                                <input type="date" required className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-ofppt outline-none" value={resDate} onChange={e => setResDate(e.target.value)} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-gray-600">Début</label>
                                    <input type="time" required className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-ofppt outline-none" value={resStart} onChange={e => setResStart(e.target.value)} />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-600">Fin</label>
                                    <input type="time" required className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-ofppt outline-none" value={resEnd} onChange={e => setResEnd(e.target.value)} />
                                </div>
                            </div>
                            <div className="flex justify-end space-x-2 mt-6">
                                <button type="button" onClick={() => setReserveModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Annuler</button>
                                <button type="submit" className="px-4 py-2 bg-ofppt text-white rounded hover:bg-ofppt-dark">Confirmer</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};