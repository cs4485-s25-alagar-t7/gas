import Section, { ISection } from '../models/Section.js'; 
import Assignment, { IAssignment } from '../models/Assignment.js';
import Candidate, { ICandidate } from '../models/Candidate.js';
import { ProfessorViewItemDTO } from '../types/domain.types.js';

export async function getProfessorView(semester?: string): Promise<ProfessorViewItemDTO[]> {
  const query = semester ? { semester } : {};
  
  const assignments = await Assignment.find(query)
    .populate<{ grader_id: ICandidate | null }>('grader_id')
    .populate<{ course_section_id: ISection | null }>({
      path: 'course_section_id',
      populate: {
        path: 'instructor'
      }
    })
    .lean();

  const candidates = await Candidate.find(query).lean();

  const view: (ProfessorViewItemDTO | null)[] = assignments.map(assignment => {
    const section = assignment.course_section_id as unknown as ISection | null;
    if (!section) return null;

    const grader = assignment.grader_id as unknown as ICandidate | null;
    const assignedCandidate = grader && grader.name ? grader.name : "";
    if (!assignedCandidate) return null;

    let recommendedCandidate = "";
    if (Array.isArray(section.requested_candidate_UTDIDs) && section.requested_candidate_UTDIDs.length > 0) {
      const utdid = section.requested_candidate_UTDIDs[0].trim();
      const candidate = candidates.find(c => String(c.netid).trim() === utdid);
      if (candidate) {
        recommendedCandidate = candidate.name;
      } else if (Array.isArray(section.recommended_candidate_names) && section.recommended_candidate_names.length > 0) {
        recommendedCandidate = section.recommended_candidate_names[0];
      } else {
        recommendedCandidate = utdid;
      }
    }

    const available = candidates.some(c =>
      c.semester === section.semester &&
      Array.isArray(c.classes) &&
      c.classes.includes(section.course_name)
    );

    let reason = "";
    if (Array.isArray(section.requested_candidate_UTDIDs) && section.requested_candidate_UTDIDs.length > 0) {
      for (let idx = 0; idx < section.requested_candidate_UTDIDs.length; idx++) {
        const utdid = section.requested_candidate_UTDIDs[idx].trim();
        const candidateInPool = candidates.find(c => String(c.netid).trim() === utdid);
        if (!candidateInPool) {
          reason = "Not in Candidate Pool";
        } else {
          const candidateAssignments = assignments.filter(a => {
            const g = a.grader_id as unknown as ICandidate | null;
            return g && String(g._id) === String(candidateInPool._id);
          });
          const assignedHere = candidateAssignments.some(a => {
            const s = a.course_section_id as unknown as ISection | null;
            return s && String(s._id) === String(section._id);
          });
          if (assignedHere) {
            reason = "";
          } else if (candidateAssignments.length > 0) {
            reason = "Candidate is assigned to another course/section";
          } else {
            reason = "Candidate is in pool but not assigned";
          }
        }
        if (reason) break;
      }
    }

    return {
      professorName: section.instructor?.name || "Unknown", 
      courseNumber: section.course_name || "Unknown", 
      section: section.section_num || "Unknown",      
      assignedCandidate,
      recommendedCandidate,
      available,
      reason
    };
  });

  return view.filter((item): item is ProfessorViewItemDTO => item !== null);
}
