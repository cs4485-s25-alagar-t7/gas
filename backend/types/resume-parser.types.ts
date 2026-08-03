export interface FeaturedSkill {
  skill: string;
  rating: number;
}

export interface SkillsSection {
  featuredSkills: FeaturedSkill[];
  descriptions: string[];
}

export interface ProfileSection {
  name: string;
  summary: string;
  email: string;
  phone: string;
  location: string;
  url: string;
}

export interface WorkExperienceItem {
  company: string;
  jobTitle: string;
  date: string;
  descriptions: string[];
}

export interface EducationItem {
  school: string;
  degree: string;
  gpa: string;
  date: string;
  descriptions: string[];
}

export interface ProjectItem {
  project: string;
  date: string;
  descriptions: string[];
}

export interface CustomSection {
  descriptions: string[];
}

export interface ParsedResume {
  profile: ProfileSection;
  educations: EducationItem[];
  workExperiences: WorkExperienceItem[];
  projects: ProjectItem[];
  skills: SkillsSection;
  custom: CustomSection;
}

export interface SaveResumeResponse {
  success: boolean;
  message?: string;
  data?: any;
}
