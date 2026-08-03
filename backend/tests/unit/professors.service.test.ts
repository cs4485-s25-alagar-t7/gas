import { describe, it, expect } from 'vitest';
import { getProfessorView } from '../../services/professors.service.js';
import Candidate from '../../models/Candidate.js';
import Section from '../../models/Section.js';
import Assignment from '../../models/Assignment.js';

describe('ProfessorsService Unit Tests', () => {
  it('aggregates professor view accurately', async () => {
    const candidate = await Candidate.create({
      name: 'Professor Choice Candidate',
      netid: 'pcc100001',
      gpa: 3.9,
      seniority: 'Masters',
      major: 'Computer Science',
      semester: 'Fall 2026',
      classes: ['CS6360']
    });

    const section = await Section.create({
      course_name: 'CS6360',
      section_num: '001',
      instructor: { name: 'Dr. Database', netid: 'db100000' },
      num_required_graders: 1,
      semester: 'Fall 2026',
      requested_candidate_UTDIDs: ['pcc100001']
    });

    await Assignment.create({
      grader_id: candidate._id,
      course_section_id: section._id,
      semester: 'Fall 2026',
      status: 'pending',
      score: 1.5
    });

    const view = await getProfessorView('Fall 2026');
    expect(view.length).toBe(1);
    expect(view[0].professorName).toBe('Dr. Database');
    expect(view[0].courseNumber).toBe('CS6360');
    expect(view[0].assignedCandidate).toBe('Professor Choice Candidate');
    expect(view[0].recommendedCandidate).toBe('Professor Choice Candidate');
    expect(view[0].available).toBe(true);
    expect(view[0].reason).toBe('');
  });
});
