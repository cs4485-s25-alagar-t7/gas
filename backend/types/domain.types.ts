import { Types } from 'mongoose';

export type SeniorityLevel = 'Freshman' | 'Sophomore' | 'Junior' | 'Senior' | 'Masters' | 'Doctorate';

export interface TimeSlot {
  day: string;
  startTime: string;
  endTime: string;
}

export interface PreferredCandidate {
  netid: string;
  rank: number;
}

export interface IInstructor {
  name: string;
  netid: string;
}

export interface CandidateDTO {
  _id: string;
  name: string;
  netid: string;
  gpa: number;
  major: string;
  minor?: string;
  classes?: string[];
  previous_grader_experience: boolean;
  seniority: SeniorityLevel;
  resume_keywords?: string[];
  semester: string;
  class_schedule?: TimeSlot[];
  assignmentStatus?: boolean;
  course?: any;
}

export interface SectionDTO {
  _id: string;
  course_name: string;
  section_num: string;
  instructor: IInstructor;
  keywords?: string[];
  semester: string;
  num_required_graders: number;
  meeting_times?: TimeSlot[];
  preferred_candidates?: PreferredCandidate[];
  requested_candidate_UTDIDs?: string[];
  recommended_candidate_names?: string[];
}

export interface AssignmentSectionInfo {
  _id: Types.ObjectId | string;
  course_name: string;
  section_num: string;
  instructor: {
    name: string;
    email: string;
  };
  num_required_graders: number;
}

export interface AssignedCandidateInfo {
  name: string;
  netid: string;
}

export interface AssignmentResponseDTO {
  _id: Types.ObjectId | string;
  section: AssignmentSectionInfo;
  assignedCandidate: AssignedCandidateInfo | null;
  semester: string;
  status: 'pending' | 'accepted' | null;
  score: number | null;
}

export interface ProfessorViewItemDTO {
  professorName: string;
  courseNumber: string;
  section: string;
  assignedCandidate: string;
  recommendedCandidate: string;
  available: boolean;
  reason: string;
}

export interface GetCandidatesFilter {
  semester?: string;
  unassigned?: string;
}

export interface ExcelCandidateRow {
  'Student ID'?: string | number;
  'Student School Year Name'?: SeniorityLevel;
  'Majors'?: string;
  'Student First Name'?: string;
  'Student Last Name'?: string;
  'Document IDs'?: string | number;
}

export interface ExcelSectionRow {
  'Course Number'?: string;
  'Section'?: string;
  'Professor Name'?: string;
  'Professor Email'?: string;
  'Keywords'?: string;
  'Num of graders'?: string | number;
  'Recommended Student ID'?: string;
  'Recommended Student Name'?: string;
}

export interface ResumeProcessError {
  filename: string;
  error: string;
}

export interface ProcessResumeZipResponse {
  message: string;
  processedCount: number;
  totalFiles: number;
  filesFound: string[];
  errors?: ResumeProcessError[];
}

export interface DeleteSemesterDataResult {
  candidates: number;
  assignments: number;
  sections: number;
}

export interface WeightConfig {
  gpa: number;
  seniority: number;
  experience: number;
  keywords: number;
  professor_preference: number;
  enable_schedule_conflict_check?: boolean;
}
