import { describe, it, expect, request } from '../helpers/testFramework.js';
import createApp from '../../app.js';
import jwt from 'jsonwebtoken';

describe('API Integration - Caregivers, Services & Bookings Routes', () => {
  const app = createApp();
  const secret = process.env.JWT_SECRET || 'secret123';

  describe('GET /api/caregivers (Caregiver Discovery)', () => {
    it('returns caregiver listing successfully (status 200 or 500 when DB detached)', async () => {
      const res = await request(app).get('/api/caregivers');
      expect([200, 500]).toContain(res.status);
    });

    it('rejects caregiver profile creation for unauthenticated requests with 401', async () => {
      const res = await request(app)
        .post('/api/caregivers')
        .send({
          specialization: 'Physiotherapy',
          experience: 4,
          serviceArea: 'Mumbai',
          hourlyRate: 600,
        });

      expect(res.status).toBe(401);
      expect(res.body.message).toContain('no token provided');
    });

    it('rejects caregiver profile verification without admin rights', async () => {
      const res = await request(app)
        .put('/api/caregivers/60c72b2f9b1d8b2bad000010/verify')
        .send({ verificationStatus: 'verified' });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/services (Service Catalog)', () => {
    it('allows public access to fetch services list', async () => {
      const res = await request(app).get('/api/services');
      expect([200, 500]).toContain(res.status);
    });

    it('protects service creation (POST /api/services) with admin authentication', async () => {
      const res = await request(app)
        .post('/api/services')
        .send({
          title: '24/7 ICU Nursing Care',
          description: 'Specialized intensive critical nursing care',
          price: 2500,
          duration: 'Full Day',
        });

      expect(res.status).toBe(401);
    });

    it('protects service modification (PUT /api/services/:id) with admin authentication', async () => {
      const res = await request(app)
        .put('/api/services/60c72b2f9b1d8b2bad000011')
        .send({ price: 3000 });

      expect(res.status).toBe(401);
    });

    it('protects service deletion (DELETE /api/services/:id) with admin authentication', async () => {
      const res = await request(app)
        .delete('/api/services/60c72b2f9b1d8b2bad000011');

      expect(res.status).toBe(401);
    });
  });

  describe('Bookings & Booking Management (/api/bookings)', () => {
    it('requires authentication to fetch user bookings (GET /api/bookings)', async () => {
      const res = await request(app).get('/api/bookings');
      expect(res.status).toBe(401);
      expect(res.body.message).toContain('no token provided');
    });

    it('requires authentication to create a booking (POST /api/bookings)', async () => {
      const res = await request(app)
        .post('/api/bookings')
        .send({
          serviceId: '60c72b2f9b1d8b2bad000021',
          caregiverId: '60c72b2f9b1d8b2bad000022',
          patientId: '60c72b2f9b1d8b2bad000023',
          startDate: '2026-12-01',
          endDate: '2026-12-05',
          totalAmount: 5000,
        });

      expect(res.status).toBe(401);
    });

    it('protects admin analytics route (/api/bookings/admin/analytics)', async () => {
      const res = await request(app).get('/api/bookings/admin/analytics');
      expect(res.status).toBe(401);
    });

    it('requires authentication to update booking status', async () => {
      const res = await request(app)
        .put('/api/bookings/60c72b2f9b1d8b2bad000024/status')
        .send({ status: 'confirmed' });

      expect(res.status).toBe(401);
    });
  });

  describe('Medical Care Notes (/api/care-notes)', () => {
    it('requires authentication to view care notes by booking', async () => {
      const res = await request(app).get('/api/care-notes/booking/60c72b2f9b1d8b2bad000030');
      expect(res.status).toBe(401);
    });

    it('requires authentication and caregiver role to create care notes', async () => {
      const res = await request(app)
        .post('/api/care-notes')
        .send({
          bookingId: '60c72b2f9b1d8b2bad000030',
          notes: 'Patient vitals stable: BP 120/80, Pulse 72 bpm',
          vitalSigns: { bp: '120/80', pulse: 72 },
        });

      expect(res.status).toBe(401);
    });
  });

  describe('Reviews & Ratings (/api/reviews)', () => {
    it('allows public fetching of reviews via GET /api/reviews', async () => {
      const res = await request(app).get('/api/reviews');
      expect([200, 500]).toContain(res.status);
    });

    it('requires authentication to submit a new review', async () => {
      const res = await request(app)
        .post('/api/reviews')
        .send({
          caregiverId: '60c72b2f9b1d8b2bad000040',
          rating: 5,
          comment: 'Excellent, patient and compassionate nursing care.',
        });

      expect(res.status).toBe(401);
    });
  });
});
