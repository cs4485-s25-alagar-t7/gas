import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../server.js';
import Candidate from '../../models/Candidate.js';

describe('Candidates API Integration Tests', () => {
  it('GET /api/candidates should return candidates list', async () => {
    await Candidate.create({
      name: 'Integration Test Candidate',
      netid: 'itc100001',
      gpa: 3.9,
      seniority: 'Senior',
      major: 'Computer Science',
      semester: 'Fall 2025'
    });

    const res = await request(app).get('/api/candidates?semester=Fall 2025');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].netid).toBe('itc100001');
  });

  it('POST /api/candidates should create a new candidate', async () => {
    const payload = {
      name: 'New Candidate',
      netid: 'nxc200002',
      gpa: 3.7,
      seniority: 'Junior',
      major: 'Software Engineering',
      semester: 'Fall 2025'
    };

    const res = await request(app)
      .post('/api/candidates')
      .send(payload);

    expect(res.status).toBe(201);
    expect(res.body.name).toBe('New Candidate');
    expect(res.body.netid).toBe('nxc200002');
  });

  it('DELETE /api/candidates/:id should remove candidate', async () => {
    const created = await Candidate.create({
      name: 'ToDelete Candidate',
      netid: 'tdc300003',
      gpa: 3.2,
      seniority: 'Junior',
      major: 'Computer Science',
      semester: 'Fall 2025'
    });

    const res = await request(app).delete(`/api/candidates/${created._id.toString()}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Candidate deleted successfully');

    const check = await Candidate.findById(created._id);
    expect(check).toBeNull();
  });
});
