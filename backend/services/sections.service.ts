import Section, { ISection } from '../models/Section.js';
import * as XLSX from 'xlsx';
import { ExcelSectionRow } from '../types/domain.types.js';

export async function createSection(data: Partial<ISection>): Promise<ISection> {
  const section = new Section(data);
  return await section.save();
}

export async function getSections(filter: Record<string, string> = {}): Promise<ISection[]> {
  return await Section.find(filter);
}

export async function getSectionById(id: string): Promise<ISection | null> {
  return await Section.findById(id);
}

export async function updateSection(id: string, data: Partial<ISection>): Promise<ISection | null> {
  return await Section.findByIdAndUpdate(id, data, { new: true });
}

export async function deleteSection(id: string): Promise<ISection | null> {
  return await Section.findByIdAndDelete(id);
}

export async function bulkCreateSectionsFromExcel(buffer: Buffer, semester: string): Promise<ISection[]> {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) throw new Error('Excel file is empty');

  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1 });
  if (data.length < 2) {
    throw new Error('No data found in the Excel file');
  }

  const headers = data[0] as string[];
  const sections: ExcelSectionRow[] = [];

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length === 0) continue;
    const section: Record<string, any> = {};
    for (let j = 0; j < headers.length; j++) {
      section[headers[j]] = row[j];
    }
    sections.push(section as ExcelSectionRow);
  }

  if (sections.length === 0) {
    throw new Error('No valid sections found in the file');
  }

  const formatted_sections: Partial<ISection>[] = sections.map(section => ({
    course_name: section['Course Number'] || '',
    section_num: section['Section'] || '',
    instructor: {
      name: section['Professor Name'] || '',
      netid: section['Professor Email'] ? section['Professor Email'].split('@')[0] : ''
    },
    keywords: section['Keywords'] ? section['Keywords'].split(',').map(keyword => keyword.trim().toLowerCase()) : [],
    semester,
    num_required_graders: parseInt(String(section['Num of graders'] || '0'), 10),
    requested_candidate_UTDIDs: section['Recommended Student ID'] ? section['Recommended Student ID'].split(',').map(utdid => utdid.trim()) : [],
    recommended_candidate_names: section['Recommended Student Name'] ? section['Recommended Student Name'].split(',').map(name => name.trim()) : []
  }));

  if (formatted_sections.length > 0) {
    console.log('First section parsed:', formatted_sections[0]);
  }

  const addedSections: ISection[] = [];
  for (const sectionData of formatted_sections) {
    const exists = await Section.findOne({
      course_name: sectionData.course_name,
      section_num: sectionData.section_num,
      semester: sectionData.semester
    });
    if (!exists) {
      const section = new Section(sectionData);
      await section.save();
      addedSections.push(section);
    }
  }

  if (addedSections.length > 0) {
    console.log('First section added:', addedSections[0]);
  }
  return addedSections;
}
