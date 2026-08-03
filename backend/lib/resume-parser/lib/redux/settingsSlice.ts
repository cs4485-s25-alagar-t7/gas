import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export const DEFAULT_THEME_COLOR = "#38bdf8";
export const DEFAULT_FONT_FAMILY = "Roboto";
export const DEFAULT_FONT_SIZE = "11";
export const DEFAULT_FONT_COLOR = "#171717";

export interface SettingsState {
    themeColor: string;
    fontFamily: string;
    fontSize: string;
    documentSize: string;
    formToShow: {
        workExperiences: boolean;
        educations: boolean;
        projects: boolean;
        skills: boolean;
        custom: boolean;
    };
    formToHeading: {
        workExperiences: string;
        educations: string;
        projects: string;
        skills: string;
        custom: string;
    };
    formsOrder: string[];
    showBulletPoints: {
        educations: boolean;
        projects: boolean;
        skills: boolean;
        custom: boolean;
    };
}

export const initialSettings: SettingsState = {
    themeColor: DEFAULT_THEME_COLOR,
    fontFamily: DEFAULT_FONT_FAMILY,
    fontSize: DEFAULT_FONT_SIZE,
    documentSize: "Letter",
    formToShow: {
        workExperiences: true,
        educations: true,
        projects: true,
        skills: true,
        custom: false,
    },
    formToHeading: {
        workExperiences: "WORK EXPERIENCE",
        educations: "EDUCATION",
        projects: "PROJECT",
        skills: "SKILLS",
        custom: "CUSTOM SECTION",
    },
    formsOrder: ["workExperiences", "educations", "projects", "skills", "custom"],
    showBulletPoints: {
        educations: true,
        projects: true,
        skills: true,
        custom: true,
    },
};

export const settingsSlice = createSlice({
    name: "settings",
    initialState: initialSettings,
    reducers: {
        changeSettings: (draft, action: PayloadAction<{ field: keyof SettingsState; value: any }>) => {
            const { field, value } = action.payload;
            (draft as any)[field] = value;
        },
        changeShowForm: (draft, action: PayloadAction<{ field: keyof SettingsState['formToShow']; value: boolean }>) => {
            const { field, value } = action.payload;
            draft.formToShow[field] = value;
        },
        changeFormHeading: (draft, action: PayloadAction<{ field: keyof SettingsState['formToHeading']; value: string }>) => {
            const { field, value } = action.payload;
            draft.formToHeading[field] = value;
        },
        changeFormOrder: (draft, action: PayloadAction<{ form: string; type: 'up' | 'down' }>) => {
            const { form, type } = action.payload;
            const lastIdx = draft.formsOrder.length - 1;
            const pos = draft.formsOrder.indexOf(form);
            const newPos = type === "up" ? pos - 1 : pos + 1;
            if (newPos >= 0 && newPos <= lastIdx) {
                const temp = draft.formsOrder[pos];
                draft.formsOrder[pos] = draft.formsOrder[newPos];
                draft.formsOrder[newPos] = temp;
            }
        },
        changeShowBulletPoints: (draft, action: PayloadAction<{ field: keyof SettingsState['showBulletPoints']; value: boolean }>) => {
            const { field, value } = action.payload;
            draft.showBulletPoints[field] = value;
        },
        setSettings: (draft, action: PayloadAction<SettingsState>) => {
            return action.payload;
        },
    },
});

export const {
    changeSettings,
    changeShowForm,
    changeFormHeading,
    changeFormOrder,
    changeShowBulletPoints,
    setSettings,
} = settingsSlice.actions;

export const selectSettings = (state: { settings: SettingsState }) => state.settings;
export const selectThemeColor = (state: { settings: SettingsState }) => state.settings.themeColor;
export const selectFormToShow = (state: { settings: SettingsState }) => state.settings.formToShow;
export const selectFormToHeading = (state: { settings: SettingsState }) => state.settings.formToHeading;
export const selectFormsOrder = (state: { settings: SettingsState }) => state.settings.formsOrder;

export default settingsSlice.reducer;
