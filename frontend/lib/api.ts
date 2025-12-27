import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

export const getDashboardStats = async () => {
  const response = await api.get("/dashboard-stats");
  return response.data;
};

export const ingestData = async (
  file: File | null,
  data: any | null,
  type: string
) => {
  const formData = new FormData();
  formData.append("type", type);
  if (file) {
    formData.append("file", file);
  }
  if (data) {
    // Send as JSON string inside form data or refactor to use JSON body
    // Using JSON body is cleaner for manual entry, but keeping FormData for unified endpoint
    // Actually, let's use JSON body if no file, but Multer expects boundary.
    // Easiest: Append 'data' as stringified JSON
    formData.append("data", JSON.stringify(data));
  }

  // Note: Express body-parser needs to handle this.
  // But wait, mixing multer and body-parser json can be tricky.
  // We'll stick to 'multipart/form-data' which Multer handles.
  // We should send json data as a field.
  // However, on backend `req.body` is populated by multer.
  // BUT multer only populates text fields if they come BEFORE the file.
  // We will append fields first.

  // Refactor:
  // If file: validation as usual.
  // If data: validation as usual.

  // Correct implementation for Axios:
  // It handles FormData correctly.

  // Correction: Validation on backend for `req.body.data` needs it to be parsed.
  // Multer parses text fields. `req.body.data` will be a string.
  // We need to JSON.parse in backend or here?
  // The backend code: `req.body.data` (if it's JSON from body-parser)
  // IF we use FormData, `req.body.data` is a string.
  // Let's rely on JSON body for pure data push if possible, but route uses `upload.single`.
  // `upload.single` creates `req.body` from text fields.
  // So we pass `data` as a JSON string in FormData.
  // Backend needs to: `Array.isArray(req.body.data) ? ...`
  // If it comes as string "[...]", we need to parse it in backend.

  // Let's assume Backend parses it. I will update backend to parse if string.

  const response = await api.post("/ingest", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const getPrediction = async () => {
  const response = await api.get("/predict");
  return response.data;
};

export const getDispatchOverview = async () => {
  const response = await api.get("/dispatch/overview");
  return response.data;
};

export default api;
