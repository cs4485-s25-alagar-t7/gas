import { describe, it, expect } from 'vitest';
import * as SectionsService from '../../services/sections.service.js';
import Section from '../../models/Section.js';
import * as XLSX from 'xlsx';

describe('SectionsService Unit Tests', () => {
  it('creates a section successfully', async () => {
    const sectionData = {
      course_name: 'CS4348',
      section_num: '001',
      instructor: { name: 'Dr. Emily', netid: 'exe100000' },
      keywords: ['operating systems', 'c'],
      semester: 'Spring 2025',
      num_required_graders: 2
    };

    const created = await SectionsService.createSection(sectionData);
    expect(created).toBeDefined();
    expect(created.course_name).toBe('CS4348');
    expect(created.num_required_graders).toBe(2);
  });

  it('retrieves sections with filters', async () => {
    await Section.create({
      course_name: 'CS1337',
      section_num: '001',
      instructor: { name: 'Dr. Alice', netid: 'axa100000' },
      semester: 'Fall 2025',
      num_required_graders: 1
    });

    const sections = await SectionsService.getSections({ semester: 'Fall 2025' });
    expect(sections.length).toBe(1);
    expect(sections[0].course_name).toBe('CS1337');
  });

  it('updates a section by ID', async () => {
    const created = await Section.create({
      course_name: 'CS2336',
      section_num: '002',
      instructor: { name: 'Dr. Bob', netid: 'bxb200000' },
      semester: 'Fall 2025',
      num_required_graders: 1
    });

    const updated = await SectionsService.updateSection(created._id.toString(), {
      num_required_graders: 3
    });

    expect(updated).toBeDefined();
    expect(updated?.num_required_graders).toBe(3);
  });

  it('deletes a section by ID', async () => {
    const created = await Section.create({
      course_name: 'CS3345',
      section_num: '001',
      instructor: { name: 'Dr. Charlie', netid: 'cxc300000' },
      semester: 'Fall 2025',
      num_required_graders: 1
    });

    const deleted = await SectionsService.deleteSection(created._id.toString());
    expect(deleted).toBeDefined();

    const found = await SectionsService.getSectionById(created._id.toString());
    expect(found).toBeNull();
  });

  it('parses bulk sections from Excel buffer', async () => {
    const excelData = [
      ['Course Number', 'Section', 'Professor Name', 'Professor Email', 'Keywords', 'Num of graders', 'Recommended Student ID', 'Recommended Student Name'],
      ['CS4301', '001', 'Dr. Professor', 'prof@utdallas.edu', 'python, ml', 2, 'student101', 'Jane Student']
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sections');
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    const added = await SectionsService.bulkCreateSectionsFromExcel(buffer, 'Spring 2026');
    expect(added.length).toBe(1);
    expect(added[0].course_name).toBe('CS4301');
    expect(added[0].instructor.netid).toBe('prof');
    expect(added[0].keywords).toEqual(['python', 'ml']);
  });
});
