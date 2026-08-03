import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../server.js';
import * as XLSX from 'xlsx';

describe('Sections API Integration Tests', () => {
  it('POST /api/sections/upload should parse uploaded Excel spreadsheet', async () => {
    const excelData = [
      ['Course Number', 'Section', 'Professor Name', 'Professor Email', 'Keywords', 'Num of graders'],
      ['CS6363', '001', 'Dr. Alg', 'alg@utdallas.edu', 'algorithms', 1]
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sections');
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    const res = await request(app)
      .post('/api/sections/upload')
      .field('semester', 'Fall 2026')
      .attach('sectionsSheet', buffer, 'sections.xlsx');

    expect(res.status).toBe(201);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].course_name).toBe('CS6363');
  });

  it('POST /api/sections/upload should reject missing file or semester', async () => {
    const res = await request(app).post('/api/sections/upload');
    expect(res.status).toBe(400);
  });
});
