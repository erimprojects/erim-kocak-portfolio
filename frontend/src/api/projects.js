import { apiRequest } from "./client.js";

//get alle projecten
export const getProjects = signal => apiRequest("/projects", { signal });// signal stopverzoek voor het afbreken lijkt op cancellationtoken.

// get op id 
export const getProject = (id, signal) => apiRequest(`/projects/${id}`, {signal});

//post nieuwe p aanmaken.
export const createProject = project => apiRequest("/projects", {method: "POST", body: project});

// put dus een wijziging
export const updateProject = (id, project) => apiRequest(`/projects/${id}`, {method: "PUT", body: project});

// delete
export const deleteProject = id => apiRequest(`/projects/${id}`, {method: "DELETE"});