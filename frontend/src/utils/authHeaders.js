export const getAuthHeaders = (extraHeaders = {}) => ({
  ...extraHeaders,
  Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
});
