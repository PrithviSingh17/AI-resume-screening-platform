import api from "../api/axios";

export const getCandidates = async (params = {}) => {
  const response = await api.get("/candidates", { params });
  return response.data;
};

export const getCandidateById = async (id) => {
  const response = await api.get(`/candidates/${id}`);
  return response.data;
};
export const semanticSearchCandidates = async (query) => {
  const response = await api.get("/candidates/semantic-search", {
    params: {
      query,
      limit: 10,
    },
  });

  return response.data;
};

export const backfillCandidateEmbeddings = async () => {
  const response = await api.post("/candidates/backfill-embeddings");

  return response.data;
};
export const uploadCandidate = async (formData) => {
  const response = await api.post("/candidates/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};