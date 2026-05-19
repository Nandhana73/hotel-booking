import React from 'react';
import { BedDouble, Sparkles } from 'lucide-react';

const RoomCard = ({ room, onBook }) => {
  const isBudget = room.type === 'Budget';

  return (
    <div className="card glass animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="room-card-header">
        <h3 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Room {room.number}</h3>
        <span className={`room-type-badge ${isBudget ? 'badge-budget' : 'badge-premium'}`}>
          {room.type}
        </span>
      </div>
      
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '2rem 0', color: isBudget ? 'var(--primary-color)' : 'var(--secondary-color)' }}>
        {isBudget ? <BedDouble size={64} /> : <Sparkles size={64} />}
      </div>

      <div style={{ marginTop: 'auto' }}>
        <button 
          onClick={() => onBook(room)} 
          className="btn btn-primary" 
          style={{ width: '100%', background: isBudget ? 'var(--primary-color)' : 'var(--secondary-color)' }}
        >
          Book Now
        </button>
      </div>
    </div>
  );
};

export default RoomCard;
