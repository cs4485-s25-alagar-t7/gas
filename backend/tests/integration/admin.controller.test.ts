import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../server.js';
import AlgorithmConfig from '../../models/AlgorithmConfig.js';

describe('Admin API Integration Tests', () => {
  it('GET /api/admin/config should return default weights when none stored', async () => {
    const res = await request(app).get('/api/admin/config?semester=Spring 2030');
    expect(res.status).toBe(200);
    expect(res.body.semester).toBe('Spring 2030');
    expect(res.body.weights).toBeDefined();
    expect(res.body.weights.seniority).toBe(0.2);
    expect(res.body.weights.experience).toBe(0.8);
  });

  it('PUT /api/admin/config should save and update dynamic weights for a semester', async () => {
    const payload = {
      semester: 'Spring 2030',
      weights: {
        gpa: 0.5,
        seniority: 0.4,
        experience: 0.9,
        keywords: 0.6,
        professor_preference: 0.8
      }
    };

    const putRes = await request(app)
      .put('/api/admin/config')
      .send(payload);

    expect(putRes.status).toBe(200);
    expect(putRes.body.config.weights.gpa).toBe(0.5);
    expect(putRes.body.config.weights.professor_preference).toBe(0.8);

    const getRes = await request(app).get('/api/admin/config?semester=Spring 2030');
    expect(getRes.status).toBe(200);
    expect(getRes.body.weights.gpa).toBe(0.5);
    expect(getRes.body.weights.professor_preference).toBe(0.8);
  });
});
