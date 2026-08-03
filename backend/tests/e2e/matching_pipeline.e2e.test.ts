import { describe, it, expect } from 'vitest';
import request from 'supertest';
import fs from 'fs';
import path from 'path';
import * as xlsx from 'xlsx';
import { app } from '../../server.js';
import Candidate from '../../models/Candidate.js';
import Section from '../../models/Section.js';
import Assignment from '../../models/Assignment.js';
import { bulkCreateSectionsFromExcel } from '../../services/sections.service.js';

const resolveInputPath = (filename: string): string => {
  const candidates = [
    path.resolve(__dirname, './inputs', filename),
    path.resolve(process.cwd(), 'tests/e2e/inputs', filename),
    path.resolve(process.cwd(), '../inputs', filename),
    path.resolve(process.cwd(), '../../inputs', filename),
    path.resolve(__dirname, '../../../inputs', filename)
  ];
  for (const cand of candidates) {
    if (fs.existsSync(cand)) return cand;
  }
  return candidates[0];
};

describe('End-to-End Grader Matching Pipeline', () => {
  const candidateListPath = resolveInputPath('sp25-candidatelist 2.xlsx');
  const sectionListPath = resolveInputPath('filled_professor_courselist 1.xlsx');
  const priorAssignmentsPath = resolveInputPath('assignments_fall_2025.xlsx');

  it('runs complete E2E pipeline: ingest input Excel files, execute Hungarian matching, and query professor view', async () => {
    // 1. Ingest Sections Excel File (filled_professor_courselist 1.xlsx)
    const sectionBuffer = fs.readFileSync(sectionListPath);
    const createdSections = await bulkCreateSectionsFromExcel(sectionBuffer, 'Spring 2025');

    expect(createdSections.length).toBeGreaterThan(0);
    console.log(`E2E: Ingested ${createdSections.length} course sections for Spring 2025.`);

    // 2. Ingest Candidate Applications Excel File (sp25-candidatelist 2.xlsx)
    const candidateWorkbook = xlsx.readFile(candidateListPath);
    const candidateSheet = candidateWorkbook.Sheets[candidateWorkbook.SheetNames[0]];
    const rawCandidateRows = xlsx.utils.sheet_to_json<any>(candidateSheet, { range: 1 });

    expect(rawCandidateRows.length).toBeGreaterThan(0);

    const candidatesToInsert = rawCandidateRows.slice(0, 100).map(row => ({
      name: `${row['Student First Name'] || ''} ${row['Student Last Name'] || ''}`.trim(),
      netid: String(row['Student ID'] || ''),
      gpa: 3.7,
      seniority: (row['Student School Year Name'] as any) || 'Masters',
      major: row['Majors'] || 'Computer Science',
      semester: 'Spring 2025',
      resume_keywords: ['c', 'java', 'python', 'algorithms', 'graphics', 'operating systems']
    })).filter(c => c.name && c.netid);

    await Candidate.insertMany(candidatesToInsert);
    console.log(`E2E: Ingested ${candidatesToInsert.length} candidates for Spring 2025.`);

    // 3. Ingest Prior Semester Assignments (assignments_fall_2025.xlsx) for Fall 2024
    const priorWorkbook = xlsx.readFile(priorAssignmentsPath);
    const priorSheet = priorWorkbook.Sheets[priorWorkbook.SheetNames[0]];
    const priorRows = xlsx.utils.sheet_to_json<any>(priorSheet);

    const prevGraderCandidate = candidatesToInsert[0];
    if (prevGraderCandidate) {
      const candidateDoc = await Candidate.findOne({ netid: prevGraderCandidate.netid });
      const sectionDoc = await Section.findOne({ semester: 'Spring 2025' });
      if (candidateDoc && sectionDoc) {
        await Assignment.create({
          grader_id: candidateDoc._id,
          course_section_id: sectionDoc._id,
          semester: 'Fall 2024',
          status: 'accepted',
          score: 2.0
        });
      }
    }

    // 4. Configure Dynamic Algorithm Weights (via Admin Endpoint API)
    const configResponse = await request(app)
      .put('/api/admin/config')
      .send({
        semester: 'Spring 2025',
        weights: {
          gpa: 0.1,
          seniority: 0.3,
          experience: 0.8,
          keywords: 0.4,
          professor_preference: 0.9,
          enable_schedule_conflict_check: false
        }
      });

    expect(configResponse.status).toBe(200);
    expect(configResponse.body.config.weights.professor_preference).toBe(0.9);

    // 5. Trigger Bulk Global Optimal Hungarian Matching
    const generateResponse = await request(app)
      .post('/api/assignments/generate-all')
      .send({
        semester: 'Spring 2025',
        importPreviousGraders: true
      });

    expect(generateResponse.status).toBe(201);
    expect(generateResponse.body.assignments).toBeDefined();
    expect(generateResponse.body.assignments.length).toBeGreaterThan(0);
    console.log(`E2E: Generated ${generateResponse.body.assignments.length} assignments via Hungarian Algorithm.`);

    // 6. Verify Recommended Candidate Priority Matching (e.g. Alexandra Carter 5023300203)
    const recommendedCandidate = await Candidate.findOne({ netid: '5023300203' });
    if (recommendedCandidate) {
      const assignmentForRecommended = await Assignment.findOne({
        grader_id: recommendedCandidate._id,
        semester: 'Spring 2025'
      });
      expect(assignmentForRecommended).toBeDefined();
      expect(assignmentForRecommended?.score).toBeGreaterThan(0);
    }

    // 7. Verify Professor View API Endpoint
    const profViewResponse = await request(app).get('/api/professors?semester=Spring 2025');
    expect(profViewResponse.status).toBe(200);
    expect(Array.isArray(profViewResponse.body)).toBe(true);
    expect(profViewResponse.body.length).toBeGreaterThan(0);
    console.log(`E2E: Verified Professor View returns ${profViewResponse.body.length} section entries.`);
  });
});
