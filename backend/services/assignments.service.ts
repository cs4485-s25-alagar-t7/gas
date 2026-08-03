import Assignment, { IAssignment, PopulatedAssignment } from '../models/Assignment.js';
import Candidate, { ICandidate } from '../models/Candidate.js';
import Section, { ISection } from '../models/Section.js';
import mongoose, { Types } from 'mongoose';
import { AssignmentResponseDTO, WeightConfig } from '../types/domain.types.js';

export class AssignmentService {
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
    const matchingKeywords = Array.isArray(section.keywords) && section.keywords.length > 0 && Array.isArray(candidate.resume_keywords)
      ? section.keywords.filter(keyword => candidate.resume_keywords!.includes(keyword))
      : [];
    const matchingKeywordsRatio = Array.isArray(section.keywords) && section.keywords.length > 0
      ? matchingKeywords.length / section.keywords.length
      : 0;

    const seniorityScore = this.getSeniorityScore(candidate.seniority);
    const experienceScore = candidate.previous_grader_experience ? 1 : 0;

    const score = (candidate.gpa * weights.gpa) + 
      (seniorityScore * weights.seniority) +
      (experienceScore * weights.experience) + 
      (matchingKeywordsRatio * weights.keywords);

    console.log(`Candidate ${candidate.name} (${candidate.netid}):`);
    console.log(`  - GPA Score: ${candidate.gpa * weights.gpa}`);
    console.log(`  - Seniority Score: ${seniorityScore * weights.seniority}`);
    console.log(`  - Experience Score: ${experienceScore * weights.experience}`);
    console.log(`  - Keywords Score: ${matchingKeywordsRatio * weights.keywords}`);
    console.log(`  - Total Score: ${score}`);
    console.log(`  - Matching Keywords: ${matchingKeywords.join(', ')}`);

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

    console.log('\n--- Starting assignment for section ---');
    const section = await Section.findById(sectionId).exec();
    if (!section) {
      console.error('Section not found:', sectionId);
      throw new Error('Section not found');
    }
    console.log(`Processing section: ${section.course_name}.${section.section_num}`);
    console.log(`Number of graders needed: ${section.num_required_graders}`);

    const currentSemesterCandidates = await Candidate.find({ semester }).exec();
    console.log('Total current semester candidates found:', currentSemesterCandidates.length);

    let previousGraders: ICandidate[] = [];
    let otherCandidates: ICandidate[] = currentSemesterCandidates;

    if (importPreviousGraders) {
      const prevSemester = this.previousSemester(semester);
      if (prevSemester) {
        console.log('Looking for graders from previous semester:', prevSemester);

        const prevAssignments = await Assignment.find({ semester: prevSemester })
          .populate<{ grader_id: ICandidate | null }>('grader_id')
          .exec();

        const prevGraderNetIds = new Set(
          prevAssignments
            .map(a => a.grader_id as unknown as ICandidate | null)
            .filter((g): g is ICandidate => g !== null && g !== undefined && typeof g.netid === 'string')
            .map(g => g.netid)
        );

        console.log('Previous semester grader netIDs:', Array.from(prevGraderNetIds));

        previousGraders = currentSemesterCandidates.filter(c => prevGraderNetIds.has(c.netid));
        otherCandidates = currentSemesterCandidates.filter(c => !prevGraderNetIds.has(c.netid));

        console.log('Found previous graders in current semester:', previousGraders.length);
        console.log('Other candidates:', otherCandidates.length);
      }
    }

    const unassignedPreviousGraders = previousGraders.filter(candidate => 
      !globallyAssignedCandidateIds.has(candidate._id.toString())
    );
    const unassignedOtherCandidates = otherCandidates.filter(candidate => 
      !globallyAssignedCandidateIds.has(candidate._id.toString())
    );

    if (unassignedPreviousGraders.length + unassignedOtherCandidates.length === 0) {
      console.log('No unassigned candidates available');
      throw new Error('No unassigned candidates found for this semester');
    }

    const weights: WeightConfig = {
      gpa: 0,
      seniority: 0.2,
      experience: 0.8,
      keywords: 0.3
    };

    let selectedAssignments: { candidate: ICandidate; score: number }[] = [];
    if (importPreviousGraders && unassignedPreviousGraders.length > 0) {
      console.log('Assigning previous graders first...');
      const previousGraderAssignments = unassignedPreviousGraders.map(candidate => ({
        candidate,
        score: 2.0
      }));
      selectedAssignments = previousGraderAssignments.slice(0, section.num_required_graders);
    }

    if (selectedAssignments.length < section.num_required_graders) {
      const remainingSlots = section.num_required_graders - selectedAssignments.length;
      const otherAssignments = unassignedOtherCandidates.map(candidate => {
        const score = this.calculateCandidateScore(candidate, section, weights);
        return { candidate, score };
      }).sort((a, b) => b.score - a.score)
        .slice(0, remainingSlots);

      selectedAssignments = [...selectedAssignments, ...otherAssignments];
    }

    const assignments: IAssignment[] = [];
    for (const { candidate, score } of selectedAssignments) {
      const assignment = new Assignment({
        grader_id: candidate._id,
        course_section_id: section._id,
        status: 'pending',
        semester,
        manuallyAssigned: false,
        score
      });

      try {
        await assignment.save();
        globallyAssignedCandidateIds.add(candidate._id.toString());
        assignments.push(assignment);
      } catch (error) {
        console.error('Error saving assignment:', error);
      }
    }

    const numToFill = section.num_required_graders - assignments.length;
    for (let i = 0; i < numToFill; i++) {
      const assignment = new Assignment({
        grader_id: null,
        course_section_id: section._id,
        status: 'pending',
        semester,
        manuallyAssigned: false,
        score: 0
      });
      try {
        await assignment.save();
        assignments.push(assignment);
      } catch (error) {
        console.error('Error saving unassigned assignment:', error);
      }
    }

    return assignments;
  }

  static async deleteAssignment(assignmentId: string): Promise<any> {
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) throw new Error('Assignment not found');
    return assignment.deleteOne();
  }

  static async createAssignmentsForAllSections(semester: string, importPreviousGraders: boolean = false): Promise<IAssignment[]> {
    console.log('\n=== Starting bulk assignment process ===');
    const sections = await Section.find({ semester }).exec();

    if (!sections || sections.length === 0) {
      throw new Error('No sections found for this semester');
    }

    const allAssignments: IAssignment[] = [];
    const globallyAssignedCandidateIds = new Set<string>();
    for (const section of sections) {
      try {
        const sectionAssignments = await this.createAssignmentsForSection(
          section._id,
          semester,
          importPreviousGraders,
          globallyAssignedCandidateIds
        );
        allAssignments.push(...sectionAssignments);
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        console.error(`Error assigning for section ${section.course_name}.${section.section_num}:`, msg);
      }
    }

    if (allAssignments.length === 0) {
      throw new Error('No assignments could be created');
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

    const weights: WeightConfig = { gpa: 0, seniority: 0.2, experience: 0.8, keywords: 0.3 };
    const scored = unassignedCandidates.map(candidate => {
      const score = this.calculateCandidateScore(candidate, section, weights);
      return { candidate, score };
    });
    scored.sort((a, b) => b.score - a.score);
    const best = scored[0];
    if (!best) throw new Error("No suitable candidate found");

    assignment.grader_id = best.candidate._id;
    assignment.manuallyAssigned = false;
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
