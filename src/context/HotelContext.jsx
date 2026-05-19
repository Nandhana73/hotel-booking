import React, { createContext, useState, useContext, useEffect } from 'react';

const HotelContext = createContext();

export const useHotel = () => useContext(HotelContext);

export const HotelProvider = ({ children }) => {
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [currentUser, setCurrentUser] = useState(null); // 'manager' or null

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  // Fetch rooms and bookings from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const roomsRes = await fetch(`${API_URL}/api/rooms`);
        if (roomsRes.ok) {
          setRooms(await roomsRes.json());
        }

        const bookingsRes = await fetch(`${API_URL}/api/bookings`);
        if (bookingsRes.ok) {
          setBookings(await bookingsRes.json());
        }
      } catch (error) {
        console.error("Error fetching data from backend:", error);
      }
    };
    fetchData();
  }, []);

  const loginManager = (username, password) => {
    if (username === '1234' && password === '1234') {
      setCurrentUser('manager');
      return true;
    }
    return false;
  };

  const logoutManager = () => {
    setCurrentUser(null);
  };

  // Check availability
  const checkAvailability = (startDate, endDate, roomType) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Filter rooms by type
    const roomsOfType = roomType === 'All' ? rooms : rooms.filter(r => r.type === roomType);
    
    // Find rooms that don't have overlapping bookings
    return roomsOfType.filter(room => {
      const roomBookings = bookings.filter(b => b.room_id === room.id);
      
      return !roomBookings.some(booking => {
        const bStart = new Date(booking.start_date);
        const bEnd = new Date(booking.end_date);
        
        // Overlap condition: Booking starts before new booking ends AND Booking ends after new booking starts
        return bStart < end && bEnd > start;
      });
    });
  };

  const bookRoom = async (roomId, guestName, startDate, endDate, persons, phone, breakfast, lunch) => {
    try {
      const response = await fetch(`${API_URL}/api/book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          room_id: roomId,
          guest_name: guestName,
          start_date: startDate,
          end_date: endDate,
          persons: persons,
          phone: phone,
          breakfast: breakfast,
          lunch: lunch
        }),
      });
      const data = await response.json();
      
      if (response.ok) {
        setBookings(prev => [...prev, data.booking]);
        return data.booking;
      }
    } catch (error) {
      console.error("Error booking room:", error);
    }
  };

  const deleteBooking = async (bookingId) => {
    try {
      const response = await fetch(`${API_URL}/api/bookings/${bookingId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setBookings(prev => prev.filter(b => b.id !== bookingId));
      }
    } catch (error) {
      console.error("Error deleting booking:", error);
    }
  };

  const value = {
    rooms,
    bookings,
    currentUser,
    loginManager,
    logoutManager,
    checkAvailability,
    bookRoom,
    deleteBooking
  };

  return (
    <HotelContext.Provider value={value}>
      {children}
    </HotelContext.Provider>
  );
};
