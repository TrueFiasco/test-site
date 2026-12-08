// ==========================================
// FIREBASE CONFIGURATION - TRUE FIASCO
// ==========================================
// 
// SETUP INSTRUCTIONS:
// 1. Go to https://console.firebase.google.com/
// 2. Create a new project (or use existing)
// 3. Add a web app to your project
// 4. Copy your Firebase config and replace the values below
// 5. Enable Firestore Database in Firebase Console
// 6. Set up Firestore security rules (see below)
// 
// ==========================================

// YOUR FIREBASE CONFIG
// Replace these values with your actual Firebase project credentials
const firebaseConfig = {
  apiKey: "AIzaSyBZUxYOKzZUA_Q32FLSOvF1JHDJMsLT0VE",
  authDomain: "true-fiasco-bookings.firebaseapp.com",
  projectId: "true-fiasco-bookings",
  storageBucket: "true-fiasco-bookings.firebasestorage.app",
  messagingSenderId: "755464362125",
  appId: "1:755464362125:web:f754d202836e62c111aac4",
  measurementId: "G-92TQ1EVMRT"
};

// Initialize Firebase
try {
    if (typeof firebase !== 'undefined') {
        firebase.initializeApp(firebaseConfig);
        const db = firebase.firestore();
        
        // Make db available globally
        window.db = db;
        
        console.log('✅ Firebase initialized successfully');
    } else {
        console.error('❌ Firebase SDK not loaded');
    }
} catch (error) {
    console.error('❌ Firebase initialization failed:', error);
}

// ==========================================
// FIRESTORE SECURITY RULES
// ==========================================
// The rules are in booking/firestore.rules. Copy that file into the Rules tab
// of Firestore in the Firebase Console, with your own User UID in it.
// Use that file and no earlier version of the rules.

// ==========================================
// FIRESTORE DATA STRUCTURE
// ==========================================
/*

COLLECTION: bookings
Document structure:
{
  service: "discovery" | "lesson",
  date: "2025-01-15" (the day in the UK),
  time: 14 (the hour in the UK, 24h format),
  dateTime: "2025-01-15T14:00:00.000Z" (full ISO datetime),
  name: "John Doe",
  email: "john@example.com",
  phone: "+44 7XXX XXXXXX" | null,
  notes: "Looking to learn TouchDesigner basics" | null,
  createdAt: "2025-01-10T10:30:00.000Z",
  status: "confirmed" | "cancelled"
}

COLLECTION: slots
One document for each booked time, and nothing else in it. The booking page
reads these: it cannot read the bookings. The document's name is the moment
booked, such as 20250115T1400Z. The admin page keeps the list in step.
Document structure:
{
  dateTime: "2025-01-15T14:00:00.000Z",
  createdAt: "2025-01-10T10:30:00.000Z"
}

COLLECTION: blockedDates
Document structure:
{
  date: "2025-01-15" (ISO date string),
  reason: "Holiday" | "Vacation" | "Other booking" | null,
  createdAt: "2025-01-10T10:30:00.000Z"
}

*/
