import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../server.js';
import Candidate from '../../models/Candidate.js';
import Section from '../../models/Section.js';
import Assignment from '../../models/Assignment.js';

describe('Assignments API Integration Tests', () => {
  it('GET /api/assignments should return all section assignments for a semester', async () => {
    const section = await Section.create({
      course_name: 'CS1337',
      section_num: '002',
      instructor: { name: 'Dr. Professor', netid: 'pxp100000' },
      num_required_graders: 2,
      semester: 'Spring 2026'
    });

    const res = await request(app).get('/api/assignments?semester=Spring 2026');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
    expect(res.body[0].section.course_name).toBe('CS1337');
  });

  it('POST /api/assignments/assign should assign candidate manually', async () => {
    const candidate = await Candidate.create({
      name: 'Assign Candidate',
      netid: 'axc500005',
      gpa: 3.8,
      seniority: 'Masters',
      major: 'Computer Science',
      semester: 'Spring 2026'
    });

    const section = await Section.create({
      course_name: 'CS2337',
      section_num: '001',
      instructor: { name: 'Dr. Teacher', netid: 'txt200000' },
      num_required_graders: 1,
      semester: 'Spring 2026'
    });

    const res = await request(app)
      .post('/api/assignments/assign')
      .send({
        candidateId: candidate._id.toString(),
        sectionId: section._id.toString(),
        semester: 'Spring 2026'
      });

    expect(res.status).toBe(201);
    expect(res.body.message).toBe('Assignment created.');
    expect(res.body.assignment.manuallyAssigned).toBe(true);
  });
});
