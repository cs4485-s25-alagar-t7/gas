import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../server.js';
import Candidate from '../../models/Candidate.js';
import Section from '../../models/Section.js';
import Assignment from '../../models/Assignment.js';

describe('Professors API Integration Tests', () => {
  it('GET /api/professors should return aggregated professor view list', async () => {
    const candidate = await Candidate.create({
      name: 'Prof Candidate',
      netid: 'prc100001',
      gpa: 3.8,
      seniority: 'Senior',
      major: 'Computer Science',
      semester: 'Spring 2027'
    });

    const section = await Section.create({
      course_name: 'CS4301',
      section_num: '001',
      instructor: { name: 'Dr. Prof', netid: 'prf100000' },
      num_required_graders: 1,
      semester: 'Spring 2027'
    });

    await Assignment.create({
      grader_id: candidate._id,
      course_section_id: section._id,
      semester: 'Spring 2027',
      status: 'pending',
      score: 1.0
    });

    const res = await request(app).get('/api/professors?semester=Spring 2027');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].professorName).toBe('Dr. Prof');
    expect(res.body[0].assignedCandidate).toBe('Prof Candidate');
  });
});
