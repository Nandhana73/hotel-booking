import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
import firebase_admin
from firebase_admin import credentials, firestore

app = Flask(__name__)
CORS(app)

# Check if we have credentials in an environment variable (for production)
firebase_creds_env = os.environ.get('FIREBASE_CREDENTIALS')
if firebase_creds_env:
    cred_dict = json.loads(firebase_creds_env)
    cred = credentials.Certificate(cred_dict)
else:
    # Fallback to local file (for development)
    cred_path = os.path.join(os.path.dirname(__file__), '..', 'hotel.json')
    cred = credentials.Certificate(cred_path)

firebase_admin.initialize_app(cred)

db = firestore.client()

# Generate our 20 rooms (10 Budget, 10 Premium)
ROOMS = []
for i in range(1, 11):
    ROOMS.append({"id": f"B{i}", "number": f"1{i:02d}", "type": "Budget"})
for i in range(1, 11):
    ROOMS.append({"id": f"P{i}", "number": f"2{i:02d}", "type": "Premium"})


# Route 1: Get all rooms
@app.route('/api/rooms', methods=['GET'])
def get_rooms():
    return jsonify(ROOMS), 200


# Route 2: Get all bookings from Firebase
@app.route('/api/bookings', methods=['GET'])
def get_bookings():
    bookings_ref = db.collection('bookings')
    docs = bookings_ref.stream()
    
    bookings = []
    for doc in docs:
        booking_data = doc.to_dict()
        booking_data['id'] = doc.id # Add the Firebase document ID so React knows it
        bookings.append(booking_data)
        
    return jsonify(bookings), 200


# Route 3: Save a new booking to Firebase
@app.route('/api/book', methods=['POST'])
def create_booking():
    data = request.json
    
    new_booking = {
        "room_id": data.get('room_id'),
        "guest_name": data.get('guest_name'),
        "start_date": data.get('start_date'),
        "end_date": data.get('end_date'),
        "persons": data.get('persons'),
        "phone": data.get('phone'),
        "breakfast": data.get('breakfast', False),
        "lunch": data.get('lunch', False)
    }
    
    # Add a new document to the 'bookings' collection in Firebase
    doc_ref = db.collection('bookings').document()
    doc_ref.set(new_booking)
    
    new_booking['id'] = doc_ref.id
    
    return jsonify({"message": "Booking successful!", "booking": new_booking}), 201

# Route 4: Delete a booking
@app.route('/api/bookings/<booking_id>', methods=['DELETE'])
def delete_booking(booking_id):
    db.collection('bookings').document(booking_id).delete()
    return jsonify({"message": "Booking deleted successfully!"}), 200


if __name__ == '__main__':
    app.run(debug=True, port=5000)
