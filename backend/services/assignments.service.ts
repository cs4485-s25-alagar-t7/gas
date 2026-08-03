import Assignment, { IAssignment, PopulatedAssignment } from '../models/Assignment.js';
import Candidate, { ICandidate } from '../models/Candidate.js';
import Section, { ISection } from '../models/Section.js';
import AlgorithmConfig from '../models/AlgorithmConfig.js';
import mongoose, { Types } from 'mongoose';
import { AssignmentResponseDTO, WeightConfig } from '../types/domain.types.js';
import { DEFAULT_WEIGHTS } from '../controllers/admin.controller.js';
import { hasScheduleConflict, solveMaxWeightBipartiteMatching } from '../lib/matching.engine.js';

export class AssignmentService {
  static async getWeightsForSemester(semester: string): Promise<WeightConfig> {
    try {
      const config = await AlgorithmConfig.findOne({ semester });
      if (config && config.weights) {
        return {
          gpa: config.weights.gpa ?? DEFAULT_WEIGHTS.gpa,
          seniority: config.weights.seniority ?? DEFAULT_WEIGHTS.seniority,
          experience: config.weights.experience ?? DEFAULT_WEIGHTS.experience,
          keywords: config.weights.keywords ?? DEFAULT_WEIGHTS.keywords,
          professor_preference: config.weights.professor_preference ?? DEFAULT_WEIGHTS.professor_preference,
          enable_schedule_conflict_check: config.weights.enable_schedule_conflict_check ?? DEFAULT_WEIGHTS.enable_schedule_conflict_check,
        };
      }
    } catch (err) {
      console.error('Error fetching config weights:', err);
    }
    return DEFAULT_WEIGHTS;
  }

  static async getAllAssignments(semester: string): Promise<AssignmentResponseDTO[]> {
    try {
      const assignments = await Assignment.find({ semester })
        .populate<{ grader_id: ICandidate | null }>('grader_id')
        .populate<{ course_section_id: ISection }>('course_section_id')
        .exec();

      return assignments.map(assignment => {
        const section = assignment.course_section_id as unknown as ISection;
        const grader = assignment.grader_id as unknown as ICandidate | null;

        return {
          _id: assignment._id,
          section: {
            _id: section._id,
            course_name: section.course_name,
            section_num: section.section_num,
            instructor: {
              name: section.instructor.name,
              email: section.instructor.netid
            },
            num_required_graders: section.num_required_graders
          },
          assignedCandidate: grader ? {
            name: grader.name,
            netid: grader.netid
          } : null,
          semester: assignment.semester,
          status: assignment.status,
          score: assignment.score
        };
      });
    } catch (err) {
      console.error("Error in getAllAssignments", err);
      throw err;
    }
  }

  static async getAssignmentsBySection(sectionId: string, semester: string): Promise<IAssignment[]> {
    return await Assignment.find({ course_section_id: sectionId, semester });
  }

  static async getAssignmentsByProfessor(professorId: string, semester: string): Promise<IAssignment[]> {
    const professors_sections = await Section.find({
      'instructor.netid': professorId,
      semester
    });
    const sectionIds = professors_sections.map(section => section._id);
    return await Assignment.find({ course_section_id: { $in: sectionIds } });
  }

  static async getAssignmentsByCandidate(candidateId: string, semester: string): Promise<IAssignment[]> {
    return await Assignment.find({ grader_id: candidateId, semester });
  }

  static async assignCandidateToSection(candidateId: string, sectionId: string | Types.ObjectId, semester: string): Promise<IAssignment> {
    const candidate = await Candidate.findOne({ _id: candidateId });
    const targetSectionId = typeof sectionId === 'object' && sectionId !== null && '_id' in sectionId
      ? (sectionId as any)._id
      : sectionId;

    if (!candidate || !targetSectionId) {
      throw new Error("Candidate or Section not found.");
    }

    const assignment = new Assignment({
      grader_id: candidate._id,
      course_section_id: targetSectionId,
      manuallyAssigned: true,
      status: 'pending',
      semester,
      score: 0,
    });

    return assignment.save();
  }

  static getSeniorityScore(seniority: string): number {
    switch (seniority) {
      case 'Junior':
        return 0.25;
      case 'Senior':
        return 0.5;
      case 'Masters':
        return 1;
      case 'Doctorate':
        return 1.5;
      default:
        return 0;
    }
  }

  static calculateCandidateScore(candidate: ICandidate, section: ISection, weights: WeightConfig): number {
    // 1. Schedule Conflict Check (if enabled)
    if (weights.enable_schedule_conflict_check && hasScheduleConflict(candidate.class_schedule, section.meeting_times)) {
      return -Infinity;
    }

    // 2. Keyword Matching
    const matchingKeywords = Array.isArray(section.keywords) && section.keywords.length > 0 && Array.isArray(candidate.resume_keywords)
      ? section.keywords.filter(keyword => candidate.resume_keywords!.includes(keyword))
      : [];
    const matchingKeywordsRatio = Array.isArray(section.keywords) && section.keywords.length > 0
      ? matchingKeywords.length / section.keywords.length
      : 0;

    const seniorityScore = this.getSeniorityScore(candidate.seniority);
    const experienceScore = candidate.previous_grader_experience ? 1 : 0;

    // 3. Professor Preference Ranking
    let profPrefScore = 0;
    if (Array.isArray(section.preferred_candidates) && section.preferred_candidates.length > 0) {
      const match = section.preferred_candidates.find(p => p.netid.toLowerCase() === candidate.netid.toLowerCase());
      if (match) {
        profPrefScore = (4 - Math.min(match.rank, 3)) / 3; // Rank 1 = 1.0, Rank 2 = 0.67, Rank 3 = 0.33
      }
    }

    const score = (candidate.gpa * (weights.gpa || 0)) + 
      (seniorityScore * (weights.seniority || 0)) +
      (experienceScore * (weights.experience || 0)) + 
      (matchingKeywordsRatio * (weights.keywords || 0)) +
      (profPrefScore * (weights.professor_preference || 0));

    console.log(`Candidate ${candidate.name} (${candidate.netid}) for section ${section.course_name}.${section.section_num}:`);
    console.log(`  - GPA Score: ${candidate.gpa * (weights.gpa || 0)}`);
    console.log(`  - Seniority Score: ${seniorityScore * (weights.seniority || 0)}`);
    console.log(`  - Experience Score: ${experienceScore * (weights.experience || 0)}`);
    console.log(`  - Keywords Score: ${matchingKeywordsRatio * (weights.keywords || 0)}`);
    console.log(`  - Prof Pref Score: ${profPrefScore * (weights.professor_preference || 0)}`);
    console.log(`  - Total Score: ${score}`);

    return score;
  }

  static previousSemester(semester: string): string | null {
    const parts = semester.split(' ');
    if (parts.length < 2) return null;
    const season = parts[0];
    const year = parseInt(parts[1], 10);
    if (isNaN(year)) return null;

    if (season.toLowerCase() === 'spring') {
      return `Fall ${year - 1}`;
    } else if (season.toLowerCase() === 'fall') {
      return `Spring ${year}`;
    }
    return null;
  }

  static async createAssignmentsForSection(
    sectionId: string | Types.ObjectId,
    semester: string,
    importPreviousGraders: boolean = false,
    globallyAssignedCandidateIds: Set<string> = new Set()
  ): Promise<IAssignment[]> {
    await Assignment.deleteMany({ course_section_id: sectionId, semester });

    const section = await Section.findById(sectionId).exec();
    if (!section) throw new Error('Section not found');

    const currentSemesterCandidates = await Candidate.find({ semester }).exec();
    const unassignedCandidates = currentSemesterCandidates.filter(c => !globallyAssignedCandidateIds.has(c._id.toString()));

    if (unassignedCandidates.length === 0) {
      throw new Error('No unassigned candidates found for this semester');
    }

    const weights = await this.getWeightsForSemester(semester);

    const scored = unassignedCandidates.map(candidate => {
      const score = this.calculateCandidateScore(candidate, section, weights);
      return { candidate, score };
    }).filter(item => item.score !== -Infinity)
      .sort((a, b) => b.score - a.score)
      .slice(0, section.num_required_graders);

    const assignments: IAssignment[] = [];
    for (const { candidate, score } of scored) {
      const assignment = new Assignment({
        grader_id: candidate._id,
        course_section_id: section._id,
        status: 'pending',
        semester,
        manuallyAssigned: false,
        score
      });
      await assignment.save();
      globallyAssignedCandidateIds.add(candidate._id.toString());
      assignments.push(assignment);
    }

    const missing = section.num_required_graders - assignments.length;
    for (let i = 0; i < missing; i++) {
      const assignment = new Assignment({
        grader_id: null,
        course_section_id: section._id,
        status: 'pending',
        semester,
        manuallyAssigned: false,
        score: 0
      });
      await assignment.save();
      assignments.push(assignment);
    }

    return assignments;
  }

  static async deleteAssignment(assignmentId: string): Promise<any> {
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) throw new Error('Assignment not found');
    return assignment.deleteOne();
  }

  static async createAssignmentsForAllSections(semester: string, importPreviousGraders: boolean = false): Promise<IAssignment[]> {
    console.log('\n=== Starting Global Bipartite Optimal Matching process ===');
    await Assignment.deleteMany({ semester });

    const sections = await Section.find({ semester }).exec();
    if (!sections || sections.length === 0) {
      throw new Error('No sections found for this semester');
    }

    const candidates = await Candidate.find({ semester }).exec();
    if (!candidates || candidates.length === 0) {
      throw new Error('No candidates found for this semester');
    }

    const weights = await this.getWeightsForSemester(semester);

    // Track previous semester grader netIDs for carry-over bonus
    const prevGraderNetIds = new Set<string>();
    if (importPreviousGraders) {
      const prevSemester = this.previousSemester(semester);
      if (prevSemester) {
        const prevAssignments = await Assignment.find({ semester: prevSemester }).populate<{ grader_id: ICandidate | null }>('grader_id');
        prevAssignments.forEach(a => {
          const grader = a.grader_id as unknown as ICandidate | null;
          if (grader && grader.netid) prevGraderNetIds.add(grader.netid);
        });
      }
    }

    // Flatten section slots into single-assignment slots
    interface SectionSlot {
      section: ISection;
      slotIndex: number;
    }

    const sectionSlots: SectionSlot[] = [];
    sections.forEach(section => {
      for (let i = 0; i < section.num_required_graders; i++) {
        sectionSlots.push({ section, slotIndex: i });
      }
    });

    // Build Weight Matrix S where S[i][j] is candidate j's match score for section slot i
    const scoreMatrix: number[][] = sectionSlots.map(slot => {
      return candidates.map(candidate => {
        let score = this.calculateCandidateScore(candidate, slot.section, weights);
        if (score !== -Infinity && importPreviousGraders && prevGraderNetIds.has(candidate.netid)) {
          score += 2.0; // Carry-over bonus for previous graders
        }
        return score;
      });
    });

    // Run Hungarian Algorithm for Global Optimal Assignment
    const matching = solveMaxWeightBipartiteMatching(scoreMatrix);

    const allAssignments: IAssignment[] = [];
    for (let i = 0; i < sectionSlots.length; i++) {
      const slot = sectionSlots[i];
      const matchedCandIndex = matching[i];
      const candidate = matchedCandIndex !== -1 ? candidates[matchedCandIndex] : null;
      const rawScore = (matchedCandIndex !== -1 && scoreMatrix[i][matchedCandIndex] !== -Infinity)
        ? scoreMatrix[i][matchedCandIndex]
        : 0;

      const assignment = new Assignment({
        grader_id: candidate ? candidate._id : null,
        course_section_id: slot.section._id,
        status: 'pending',
        semester,
        manuallyAssigned: false,
        score: rawScore
      });

      await assignment.save();
      allAssignments.push(assignment);
    }

    return allAssignments;
  }

  static async getAllSectionAssignments(semester: string): Promise<AssignmentResponseDTO[]> {
    const sections = await Section.find({ semester }).sort({ course_name: 1, section_num: 1 });
    const assignments = await Assignment.find({ semester })
      .populate<{ grader_id: ICandidate | null }>('grader_id')
      .populate<{ course_section_id: ISection }>('course_section_id');

    const assignmentMap: Record<string, PopulatedAssignment[]> = {};
    assignments.forEach(a => {
      const section = a.course_section_id as unknown as ISection | null;
      if (!section || !section._id) return;
      const key = section._id.toString();
      if (!assignmentMap[key]) assignmentMap[key] = [];
      assignmentMap[key].push(a as unknown as PopulatedAssignment);
    });

    Object.values(assignmentMap).forEach(arr => arr.sort((a, b) => String(a._id).localeCompare(String(b._id))));

    for (const section of sections) {
      const sectionKey = section._id.toString();
      const sectionAssignments = assignmentMap[sectionKey] || [];
      const missing = section.num_required_graders - sectionAssignments.length;
      for (let i = 0; i < missing; i++) {
        const newAssignment = new Assignment({
          grader_id: null,
          course_section_id: section._id,
          status: 'pending',
          semester: section.semester,
          manuallyAssigned: false,
          score: 0
        });
        await newAssignment.save();
        sectionAssignments.push(newAssignment as unknown as PopulatedAssignment);
      }
      assignmentMap[sectionKey] = sectionAssignments;
    }

    const result: AssignmentResponseDTO[] = [];
    sections.forEach(section => {
      const sectionKey = section._id.toString();
      const sectionAssignments = assignmentMap[sectionKey] || [];
      for (let i = 0; i < section.num_required_graders; i++) {
        const assignment = sectionAssignments[i];
        const grader = assignment?.grader_id ?? null;

        result.push({
          _id: assignment ? assignment._id : `${section._id}-${i}`,
          section: {
            _id: section._id,
            course_name: section.course_name,
            section_num: section.section_num,
            instructor: {
              name: section.instructor.name,
              email: section.instructor.netid
            },
            num_required_graders: section.num_required_graders
          },
          assignedCandidate: grader ? {
            name: grader.name,
            netid: grader.netid
          } : null,
          semester: section.semester,
          status: assignment ? assignment.status : null,
          score: assignment ? assignment.score : null
        });
      }
    });
    return result;
  }

  static async swapCandidateInAssignment(assignmentId: string, candidateId: string): Promise<IAssignment> {
    if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
      throw new Error("Invalid assignment slot ID.");
    }
    const candidate = await Candidate.findById(candidateId);
    if (!candidate) throw new Error("Candidate not found.");

    const assignmentToUpdate = await Assignment.findById(assignmentId);
    if (!assignmentToUpdate) throw new Error("Assignment slot not found.");
    const semester = assignmentToUpdate.semester;

    const alreadyAssigned = await Assignment.findOne({
      grader_id: candidateId,
      semester,
      _id: { $ne: assignmentId }
    });
    if (alreadyAssigned) {
      throw new Error("Candidate is already assigned to another section in this semester.");
    }

    assignmentToUpdate.grader_id = candidate._id;
    assignmentToUpdate.manuallyAssigned = true;
    await assignmentToUpdate.save();
    return assignmentToUpdate;
  }

  static async autoAssignToAssignment(assignmentId: string): Promise<IAssignment> {
    const assignment = await Assignment.findById(assignmentId).populate<{ course_section_id: ISection }>('course_section_id');
    if (!assignment || !assignment.course_section_id) throw new Error("Assignment or Section not found.");
    const section = assignment.course_section_id as unknown as ISection;
    const semester = assignment.semester;

    const candidates = await Candidate.find({ semester }).exec();
    const assignedAssignments = await Assignment.find({ semester });
    const assignedCandidateIds = assignedAssignments.map(a => String(a.grader_id));
    const unassignedCandidates = candidates.filter(c => !assignedCandidateIds.includes(String(c._id)));
    if (unassignedCandidates.length === 0) throw new Error("No unassigned candidates available");

    const weights = await this.getWeightsForSemester(semester);
    const scored = unassignedCandidates.map(candidate => {
      const score = this.calculateCandidateScore(candidate, section, weights);
      return { candidate, score };
    }).filter(item => item.score !== -Infinity);

    scored.sort((a, b) => b.score - a.score);
    const best = scored[0];
    if (!best) throw new Error("No suitable candidate found");

    assignment.grader_id = best.candidate._id;
    assignment.manuallyAssigned = false;
    assignment.score = best.score;
    await assignment.save();
    return assignment as unknown as IAssignment;
  }

  static async unassignCandidate(assignmentId: string): Promise<IAssignment> {
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      throw new Error('Assignment not found');
    }

    assignment.grader_id = undefined;
    assignment.manuallyAssigned = false;
    assignment.status = 'pending';
    assignment.score = 0;

    await assignment.save();
    return assignment;
  }
}

export default AssignmentService;
