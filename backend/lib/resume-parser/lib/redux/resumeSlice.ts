import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Profile {
    name: string;
    summary: string;
    email: string;
    phone: string;
    location: string;
    url: string;
}

export interface WorkExperience {
    company: string;
    jobTitle: string;
    date: string;
    descriptions: string[];
}

export interface Education {
    school: string;
    degree: string;
    gpa: string;
    date: string;
    descriptions: string[];
}

export interface Project {
    project: string;
    date: string;
    descriptions: string[];
}

export interface FeaturedSkill {
    skill: string;
    rating: number;
}

export interface Skills {
    featuredSkills: FeaturedSkill[];
    descriptions: string[];
}

export interface Custom {
    descriptions: string[];
}

export interface ResumeState {
    profile: Profile;
    workExperiences: WorkExperience[];
    educations: Education[];
    projects: Project[];
    skills: Skills;
    custom: Custom;
}

export const initialProfile: Profile = {
    name: "",
    summary: "",
    email: "",
    phone: "",
    location: "",
    url: "",
};

export const initialWorkExperience: WorkExperience = {
    company: "",
    jobTitle: "",
    date: "",
    descriptions: [],
};

export const initialEducation: Education = {
    school: "",
    degree: "",
    gpa: "",
    date: "",
    descriptions: [],
};

export const initialProject: Project = {
    project: "",
    date: "",
    descriptions: [],
};

export const initialFeaturedSkill: FeaturedSkill = { skill: "", rating: 4 };
export const initialFeaturedSkills: FeaturedSkill[] = Array(6).fill(initialFeaturedSkill);
export const initialSkills: Skills = {
    featuredSkills: initialFeaturedSkills,
    descriptions: [],
};

export const initialCustom: Custom = {
    descriptions: [],
};

export const initialResumeState: ResumeState = {
    profile: initialProfile,
    workExperiences: [initialWorkExperience],
    educations: [initialEducation],
    projects: [initialProject],
    skills: initialSkills,
    custom: initialCustom,
};

export const resumeSlice = createSlice({
    name: "resume",
    initialState: initialResumeState,
    reducers: {
        changeProfile: (draft, action: PayloadAction<{ field: keyof Profile; value: string }>) => {
            const { field, value } = action.payload;
            draft.profile[field] = value;
        },
        changeWorkExperiences: (draft, action: PayloadAction<{ idx: number; field: keyof WorkExperience; value: any }>) => {
            const { idx, field, value } = action.payload;
            const workExperience = draft.workExperiences[idx];
            if (workExperience) (workExperience as any)[field] = value;
        },
        changeEducations: (draft, action: PayloadAction<{ idx: number; field: keyof Education; value: any }>) => {
            const { idx, field, value } = action.payload;
            const education = draft.educations[idx];
            if (education) (education as any)[field] = value;
        },
        changeProjects: (draft, action: PayloadAction<{ idx: number; field: keyof Project; value: any }>) => {
            const { idx, field, value } = action.payload;
            const project = draft.projects[idx];
            if (project) (project as any)[field] = value;
        },
        changeSkills: (draft, action: PayloadAction<{ field: string; value?: string[]; idx?: number; skill?: string; rating?: number }>) => {
            const { field } = action.payload;
            if (field === "descriptions") {
                const value = action.payload.value;
                draft.skills.descriptions = value || [];
            } else if (action.payload.idx !== undefined) {
                const { idx, skill, rating } = action.payload;
                const featuredSkill = draft.skills.featuredSkills[idx];
                if (featuredSkill) {
                    if (skill !== undefined) featuredSkill.skill = skill;
                    if (rating !== undefined) featuredSkill.rating = rating;
                }
            }
        },
        changeCustom: (draft, action: PayloadAction<{ value: string[] }>) => {
            draft.custom.descriptions = action.payload.value;
        },
        addSectionInForm: (draft, action: PayloadAction<{ form: 'workExperiences' | 'educations' | 'projects' }>) => {
            const { form } = action.payload;
            switch (form) {
                case "workExperiences":
                    draft.workExperiences.push(structuredClone(initialWorkExperience));
                    break;
                case "educations":
                    draft.educations.push(structuredClone(initialEducation));
                    break;
                case "projects":
                    draft.projects.push(structuredClone(initialProject));
                    break;
            }
        },
        moveSectionInForm: (draft, action: PayloadAction<{ form: 'workExperiences' | 'educations' | 'projects'; idx: number; direction: 'up' | 'down' }>) => {
            const { form, idx, direction } = action.payload;
            if ((idx === 0 && direction === "up") || (idx === draft[form].length - 1 && direction === "down")) {
                return;
            }
            const section = draft[form][idx];
            if (direction === "up") {
                draft[form][idx] = draft[form][idx - 1];
                draft[form][idx - 1] = section;
            } else {
                draft[form][idx] = draft[form][idx + 1];
                draft[form][idx + 1] = section;
            }
        },
        deleteSectionInFormByIdx: (draft, action: PayloadAction<{ form: 'workExperiences' | 'educations' | 'projects'; idx: number }>) => {
            const { form, idx } = action.payload;
            draft[form].splice(idx, 1);
        },
        setResume: (draft, action: PayloadAction<ResumeState>) => {
            return action.payload;
        },
    },
});

export const {
    changeProfile,
    changeWorkExperiences,
    changeEducations,
    changeProjects,
    changeSkills,
    changeCustom,
    addSectionInForm,
    moveSectionInForm,
    deleteSectionInFormByIdx,
    setResume,
} = resumeSlice.actions;

export const selectResume = (state: { resume: ResumeState }) => state.resume;
export const selectProfile = (state: { resume: ResumeState }) => state.resume.profile;
export const selectWorkExperiences = (state: { resume: ResumeState }) => state.resume.workExperiences;
export const selectEducations = (state: { resume: ResumeState }) => state.resume.educations;
export const selectProjects = (state: { resume: ResumeState }) => state.resume.projects;
export const selectSkills = (state: { resume: ResumeState }) => state.resume.skills;
export const selectCustom = (state: { resume: ResumeState }) => state.resume.custom;

export default resumeSlice.reducer;
