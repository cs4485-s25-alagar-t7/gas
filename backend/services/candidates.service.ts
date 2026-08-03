import Candidate, { ICandidate } from '../models/Candidate.js';
import Assignment from '../models/Assignment.js';
import Section from '../models/Section.js';
import * as xlsx from 'xlsx';
import JSZip from 'jszip';
import { parseResume } from '../lib/resume-parser/services/parsing.service.js';
import {
  CandidateDTO,
  GetCandidatesFilter,
  ExcelCandidateRow,
  ProcessResumeZipResponse,
  DeleteSemesterDataResult,
  ResumeProcessError,
  SeniorityLevel
} from '../types/domain.types.js';
import { ParsedResume } from '../types/resume-parser.types.js';

export class CandidateService {
  static async getCandidates({ semester, unassigned }: GetCandidatesFilter): Promise<CandidateDTO[]> {
    const filter: Record<string, string> = {};
    if (semester) filter.semester = semester;

    let candidates = await Candidate.find(filter);

    if (unassigned === 'true' && semester) {
      const assigned = await Assignment.find({ semester }).distinct('grader_id');
      const assignedIds = new Set(assigned.map(id => String(id)));
      candidates = candidates.filter(c => !assignedIds.has(c._id.toString()));
    }

    const assignments = await Assignment.find(semester ? { semester } : {}).populate('course_section_id');

    console.log("Total candidates:", candidates.length);
    console.log("Total assignments:", assignments.length);

    const result: CandidateDTO[] = candidates.map(candidate => {
      const assigned = assignments.find(a => a.grader_id?.toString() === candidate._id.toString());
      const candidateObj = candidate.toObject();

      return {
        ...candidateObj,
        _id: candidate._id.toString(),
        assignmentStatus: !!assigned,
        course: assigned?.course_section_id || null,
      };
    });

    return result;
  }

  static async bulkModifyCandidatesFromExcel(excelBuffer: Buffer, semester: string): Promise<string[]> {
    const workbook = xlsx.read(excelBuffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) throw new Error('Excel sheet is empty');

    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json<ExcelCandidateRow>(sheet, { range: 1 });

    if (!data.length) {
      throw new Error('No data found in the Excel file');
    }

    const existingCandidates = await Candidate.find({ semester });
    const existingCandidatesMap = new Map<string, ICandidate>(existingCandidates.map(c => [c.netid, c]));
    const updatePromises: Promise<void>[] = [];
    const updatedCandidates: string[] = [];

    for (const row of data) {
      const UTDID = row['Student ID']?.toString();
      const seniority = row['Student School Year Name'];
      const major = row['Majors'];
      const firstName = row['Student First Name'] || '';
      const lastName = row['Student Last Name'] || '';
      const name = `${firstName} ${lastName}`.trim();
      const document_id = row['Document IDs']?.toString();

      if (!document_id || !seniority || !major || !UTDID) {
        throw new Error('Missing required fields in the Excel file');
      }
      const candidate = existingCandidatesMap.get(document_id);
      if (candidate) {
        updatePromises.push(
          Candidate.findByIdAndUpdate(candidate._id, {
            seniority,
            major,
            netid: UTDID,
            name
          }, { new: true }).then(updated => {
            if (updated) {
              updatedCandidates.push(updated.netid);
            }
          })
        );
      } else {
        console.error(`Candidate with netid/document_id ${document_id} was in the excel sheet but not found in the database`);
      }
    }

    await Promise.all(updatePromises);

    if (updatedCandidates.length === 0) {
      throw new Error('No valid candidates found in the file');
    }
    console.log(`Successfully updated ${updatedCandidates.length} candidates' IDs`);
    return updatedCandidates;
  }

  static async addCandidate(candidateData: Partial<ICandidate>): Promise<ICandidate> {
    const newCandidate = new Candidate(candidateData);
    return await newCandidate.save();
  }

  static async removeCandidate(id: string): Promise<ICandidate | null> {
    return await Candidate.findByIdAndDelete(id);
  }

  static async deleteAllBySemester(semester: string): Promise<DeleteSemesterDataResult> {
    const candidateResult = await Candidate.deleteMany({ semester });
    const assignmentResult = await Assignment.deleteMany({ semester });
    const sectionResult = await Section.deleteMany({ semester });
    return {
      candidates: candidateResult.deletedCount || 0,
      assignments: assignmentResult.deletedCount || 0,
      sections: sectionResult.deletedCount || 0
    };
  }

  static async deleteAll(): Promise<{ deletedCount: number }> {
    const result = await Candidate.deleteMany({});
    return { deletedCount: result.deletedCount || 0 };
  }

  static async getAllSemesters(): Promise<string[]> {
    const semesters = await Candidate.distinct('semester');
    return semesters.map(s => String(s));
  }

  static async getRecentCandidates(semester: string, count: number): Promise<ICandidate[]> {
    return await Candidate
      .find({ semester })
      .sort({ _id: -1 })
      .limit(count);
  }

  static async processResumeZip(zipBuffer: Buffer, semester: string): Promise<ProcessResumeZipResponse> {
    const hasGraderExperience = (resumeData: ParsedResume): boolean => {
      const experience = (resumeData.workExperiences || [])
        .map(exp => `${exp.jobTitle} ${exp.company} ${(exp.descriptions || []).join(' ')}`)
        .join(' ');
      const education = (resumeData.educations || [])
        .map(edu => (edu.descriptions || []).join(' '))
        .join(' ');
      const allText = experience + education;
      const allTextLower = allText.toLowerCase();
      return allText.includes('TA') || allTextLower.includes('grader') || allTextLower.includes('teaching assistant');
    };

    const generateRandomValues = (id: string): { major: string; seniority: SeniorityLevel; gpa: number; netid: string } => {
      const majors = ['Computer Science', 'Software Engineering', 'Computer Engineering', 'Data Science', 'Information Technology'];
      const seniorities: SeniorityLevel[] = ['Junior', 'Senior', 'Masters', 'Doctorate'];
      const gpa = (3.0 + Math.random()).toFixed(2);
      return {
        major: majors[Math.floor(Math.random() * majors.length)],
        seniority: seniorities[Math.floor(Math.random() * seniorities.length)],
        gpa: parseFloat(gpa),
        netid: id,
      };
    };

    let zipContent: JSZip;
    try {
      const zip = new JSZip();
      zipContent = await zip.loadAsync(zipBuffer, {
        createFolders: true,
        checkCRC32: true
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error('Invalid zip file: ' + message);
    }

    const files: { name: string; file: JSZip.JSZipObject }[] = [];
    zipContent.forEach((relativePath, file) => {
      if (!file.dir) {
        files.push({
          name: relativePath,
          file
        });
      }
    });

    let processedCount = 0;
    const errors: ResumeProcessError[] = [];

    for (const { name, file } of files) {
      if (name.toLowerCase().endsWith('.pdf')) {
        try {
          let pdfBuffer: Buffer;
          try {
            pdfBuffer = await file.async('nodebuffer');
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            errors.push({ filename: name, error: 'Failed to extract PDF: ' + message });
            continue;
          }

          try {
            const resumeData: ParsedResume = await parseResume(pdfBuffer);

            const filenameParts = name.replace('.pdf', '').split('_');
            const extractedName = filenameParts.slice(0, -1).join(' ');
            const extractedId = filenameParts[filenameParts.length - 1];

            const randomValues = generateRandomValues(extractedId);

            const keywords_string_from_featured = resumeData.skills?.featuredSkills
              ? resumeData.skills.featuredSkills.map(featSkill => featSkill.skill?.toLowerCase().trim() ?? "").join(",")
              : "";
            const all_keywords: string[] = resumeData.skills?.descriptions
              ? (resumeData.skills.descriptions.join(",") + keywords_string_from_featured)
                  .toLowerCase()
                  .split(/[,:()]/)
                  .map(skill => skill.trim())
                  .filter(skill => skill.length > 0 && skill.length <= 18)
              : [];

            const experience = hasGraderExperience(resumeData);
            const candidateData: Partial<ICandidate> = {
              name: extractedName,
              ...randomValues,
              semester,
              previous_grader_experience: experience,
              resume_keywords: [...new Set(all_keywords)],
            };

            try {
              await CandidateService.addCandidate(candidateData);
              processedCount++;
            } catch (error) {
              const message = error instanceof Error ? error.message : String(error);
              errors.push({ filename: name, error: 'Failed to save to database: ' + message });
              continue;
            }
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            errors.push({ filename: name, error: 'Failed to parse resume: ' + message });
            continue;
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          errors.push({ filename: name, error: message });
        }
      }
    }

    if (processedCount === 0) {
      return {
        message: 'No resumes were processed. Please check that your ZIP file contains PDF files.',
        processedCount: 0,
        totalFiles: files.length,
        filesFound: files.map(f => f.name),
        errors: errors.length > 0 ? errors : undefined
      };
    }

    return {
      message: `Successfully processed ${processedCount} resumes`,
      processedCount,
      totalFiles: files.length,
      filesFound: files.map(f => f.name),
      errors: errors.length > 0 ? errors : undefined
    };
  }
}

export default CandidateService;
