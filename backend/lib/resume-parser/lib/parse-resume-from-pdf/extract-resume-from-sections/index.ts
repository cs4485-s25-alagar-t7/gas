import { extractProfile } from "./extract-profile.js";
import { extractEducation } from "./extract-education.js";
import { extractWorkExperience } from "./extract-work-experience.js";
import { extractProject } from "./extract-project.js";
import { extractSkills } from "./extract-skills.js";
import { ResumeSections } from "../types.js";

export const extractResumeFromSections = (sections: ResumeSections) => {
    const profile = extractProfile(sections).profile;
    const educations = extractEducation(sections).educations;
    const workExperiences = extractWorkExperience(sections).workExperiences;
    const projects = extractProject(sections).projects;
    const skills = extractSkills(sections).skills;

    return {
        profile,
        educations,
        workExperiences,
        projects,
        skills,
        custom: {
            descriptions: [],
        },
    };
};
