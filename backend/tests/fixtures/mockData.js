/**
 * Common test fixtures for User, Caregiver, Patient, Service, and Booking entities.
 */

export const mockUsers = {
  admin: {
    name: 'Admin Tester',
    email: 'admin.test@example.com',
    password: 'password123',
    phone: '9876543210',
    role: 'admin',
    emailVerified: true,
  },
  caregiver: {
    name: 'Nurse Priya',
    email: 'priya.nurse@example.com',
    password: 'password123',
    phone: '9811223344',
    role: 'caregiver',
    specialization: 'Geriatric Nursing',
    experience: 5,
    serviceArea: 'Delhi NCR',
    hourlyRate: 500,
    emailVerified: true,
  },
  patient: {
    name: 'Rajesh Sharma',
    email: 'rajesh.user@example.com',
    password: 'password123',
    phone: '9822334455',
    role: 'user',
    emailVerified: true,
  },
  unverifiedUser: {
    name: 'Unverified User',
    email: 'unverified@example.com',
    password: 'password123',
    phone: '9833445566',
    role: 'user',
    emailVerified: false,
  },
};

export const mockService = {
  title: 'Post-Operative Elderly Care',
  description: 'Comprehensive post-surgical nursing and monitoring care at home.',
  category: 'Nursing',
  price: 1200,
  duration: 'Full Day',
};

export const mockPatientRecord = {
  name: 'Kailash Sharma',
  age: 78,
  gender: 'Male',
  medicalHistory: 'Hypertension, Diabetes Type 2',
  emergencyContact: {
    name: 'Rajesh Sharma',
    phone: '9822334455',
    relationship: 'Son',
  },
};
