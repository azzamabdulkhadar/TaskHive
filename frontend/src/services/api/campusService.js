import api from "./axiosInstance";

export const getExams    = ()         => api.get("/exams");
export const createExam  = (data)     => api.post("/exams", data);
export const updateExam  = (id, data) => api.patch(`/exams/${id}`, data);
export const deleteExam  = (id)       => api.delete(`/exams/${id}`);

export const getCollegeContacts   = ()         => api.get("/college-contacts");
export const createCollegeContact = (data)     => api.post("/college-contacts", data);
export const updateCollegeContact = (id, data) => api.patch(`/college-contacts/${id}`, data);
export const deleteCollegeContact = (id)       => api.delete(`/college-contacts/${id}`);
