import React, { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import RoomCard from '../components/RoomCard';
import { Search } from 'lucide-react';
import { format } from 'date-fns';

const Home = () => {
  const { checkAvailability, bookRoom } = useHotel();
  
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [roomType, setRoomType] = useState('All');
  
  const [availableRooms, setAvailableRooms] = useState(null);
  
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [guestName, setGuestName] = useState('');
  const [persons, setPersons] = useState('1');
  const [phone, setPhone] = useState('');
  const [breakfast, setBreakfast] = useState(false);
  const [lunch, setLunch] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!startDate || !endDate) return alert("Please select both dates");
    if (new Date(startDate) >= new Date(endDate)) return alert("End date must be after start date");

    const rooms = checkAvailability(startDate, endDate, roomType);
    setAvailableRooms(rooms);
    setBookingSuccess(false);
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!guestName.trim()) return alert("Please enter guest name");
    if (!phone.trim()) return alert("Please enter phone number");
    
    await bookRoom(selectedRoom.id, guestName, startDate, endDate, persons, phone, breakfast, lunch);
    
    setBookingSuccess(true);
    setTimeout(() => {
      setSelectedRoom(null);
      setGuestName('');
      setPersons('1');
      setPhone('');
      setBreakfast(false);
      setLunch(false);
      // Refresh available rooms
      setAvailableRooms(checkAvailability(startDate, endDate, roomType));
    }, 2000);
  };

  return (
    <div className="container animate-fade-in">
      <div className="page-header text-center" style={{ textAlign: 'center' }}>
        <h1>Find Your Perfect Stay</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '0.5rem' }}>Experience luxury and comfort tailored to your needs.</p>
      </div>

      <div className="card glass" style={{ marginBottom: '3rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', alignItems: 'end' }}>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label>Check-in Date</label>
            <input type="date" className="input-field" value={startDate} onChange={e => setStartDate(e.target.value)} required min={new Date().toISOString().split('T')[0]} />
          </div>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label>Check-out Date</label>
            <input type="date" className="input-field" value={endDate} onChange={e => setEndDate(e.target.value)} required min={startDate || new Date().toISOString().split('T')[0]} />
          </div>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label>Room Type</label>
            <select className="input-field" value={roomType} onChange={e => setRoomType(e.target.value)}>
              <option value="All">All Types</option>
              <option value="Budget">Budget</option>
              <option value="Premium">Premium</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary" style={{ height: '46px' }}>
            <Search size={20} /> Check Availability
          </button>
        </form>
      </div>

      {availableRooms && (
        <div>
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>
            Available Rooms ({availableRooms.length})
          </h2>
          {availableRooms.length > 0 ? (
            <div className="room-grid">
              {availableRooms.map(room => (
                <RoomCard key={room.id} room={room} onBook={() => setSelectedRoom(room)} />
              ))}
            </div>
          ) : (
            <div className="card glass text-center" style={{ textAlign: 'center', padding: '3rem' }}>
              <p style={{ color: 'var(--text-muted)' }}>No rooms available for the selected dates and type.</p>
            </div>
          )}
        </div>
      )}

      {/* Booking Modal */}
      {selectedRoom && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)', padding: '1rem', paddingTop: '5vh', overflowY: 'auto' }}>
          <div className="card glass" style={{ width: '100%', maxWidth: '450px', padding: '2rem' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Complete Booking</h3>
            
            {bookingSuccess ? (
              <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--success-color)' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✓</div>
                <h4>Booking Successful!</h4>
              </div>
            ) : (
              <form onSubmit={handleBook}>
                <div style={{ marginBottom: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <p>Room: <strong style={{ color: 'white' }}>{selectedRoom.number} ({selectedRoom.type})</strong></p>
                  <p>Persons: <strong style={{ color: 'white' }}>{persons}</strong></p>
                  <p>Check-in: <strong style={{ color: 'white' }}>{format(new Date(startDate), 'PPP')}</strong></p>
                  <p>Check-out: <strong style={{ color: 'white' }}>{format(new Date(endDate), 'PPP')}</strong></p>
                </div>

                <div className="input-group">
                  <label>Guest Name</label>
                  <input type="text" className="input-field" value={guestName} onChange={e => setGuestName(e.target.value)} placeholder="Enter full name" required />
                </div>
                
                <div className="input-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label>Phone Number</label>
                    <input type="tel" className="input-field" value={phone} onChange={e => setPhone(e.target.value)} placeholder="Phone number" required />
                  </div>
                  <div>
                    <label>No. of Persons</label>
                    <select className="input-field" value={persons} onChange={e => setPersons(e.target.value)} required>
                      <option value="1">1 Person</option>
                      <option value="2">2 Persons</option>
                    </select>
                  </div>
                </div>

                <div className="input-group" style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input type="checkbox" checked={breakfast} onChange={e => setBreakfast(e.target.checked)} style={{ width: '1.2rem', height: '1.2rem', accentColor: 'var(--primary-color)' }} />
                    Breakfast
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input type="checkbox" checked={lunch} onChange={e => setLunch(e.target.checked)} style={{ width: '1.2rem', height: '1.2rem', accentColor: 'var(--primary-color)' }} />
                    Lunch
                  </label>
                </div>
                
                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                  <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setSelectedRoom(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Confirm</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
