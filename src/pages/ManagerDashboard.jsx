import React from 'react';
import { Navigate } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { Trash2 } from 'lucide-react';
import { format } from 'date-fns';

const ManagerDashboard = () => {
  const { currentUser, bookings, rooms, deleteBooking } = useHotel();

  if (currentUser !== 'manager') {
    return <Navigate to="/manager/login" replace />;
  }

  const getRoomDetails = (roomId) => {
    return rooms.find(r => r.id === roomId) || {};
  };

  return (
    <div className="container animate-fade-in">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage all hotel bookings and room statuses.</p>
      </div>

      <div className="card glass">
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Current Bookings</h2>
        
        {bookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            No bookings found.
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Guest Name</th>
                  <th>Contact</th>
                  <th>Room</th>
                  <th>Dates</th>
                  <th>Persons</th>
                  <th>Food</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(booking => {
                  const room = getRoomDetails(booking.room_id);
                  return (
                    <tr key={booking.id}>
                      <td style={{ fontWeight: '500' }}>{booking.guest_name}<br/><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{booking.id}</span></td>
                      <td>{booking.phone || 'N/A'}</td>
                      <td>
                        {room.number}
                        <br />
                        <span className={`room-type-badge ${room.type === 'Budget' ? 'badge-budget' : 'badge-premium'}`} style={{ padding: '2px 8px', fontSize: '0.75rem', marginTop: '4px', display: 'inline-block' }}>
                          {room.type}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.9rem' }}>
                        {format(new Date(booking.start_date), 'MMM dd')} - {format(new Date(booking.end_date), 'MMM dd, yyyy')}
                      </td>
                      <td>{booking.persons || 1}</td>
                      <td style={{ fontSize: '0.85rem' }}>
                        {booking.breakfast ? '🥞 Breakfast' : ''}
                        {booking.breakfast && booking.lunch ? <br/> : ''}
                        {booking.lunch ? '🍱 Lunch' : ''}
                        {!booking.breakfast && !booking.lunch ? '-' : ''}
                      </td>
                      <td>
                        <button 
                          onClick={() => {
                            if (window.confirm('Are you sure you want to cancel this booking?')) {
                              deleteBooking(booking.id);
                            }
                          }} 
                          className="btn btn-danger" 
                          style={{ padding: '0.5rem', borderRadius: '6px' }}
                          title="Cancel Booking"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagerDashboard;
