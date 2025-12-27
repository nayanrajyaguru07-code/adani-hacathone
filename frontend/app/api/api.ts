import axios from "axios";

export const runOptimization = async (file: File) => {
  const form = new FormData();
  form.append("file", file);

  const res = await axios.post("http://localhost:8000/optimize", form);
  return res.data;
};
