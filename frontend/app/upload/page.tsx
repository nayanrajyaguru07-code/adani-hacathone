"use client";
import { useState } from "react";
import { ingestData } from "@/lib/api";
import {
  UploadCloud,
  CheckCircle,
  AlertCircle,
  FileText,
  Keyboard,
  FileSpreadsheet,
} from "lucide-react";

// STRICT SCHEMA DEFINITIONS
const SCHEMAS: any = {
  dispatch: [
    { name: "Dispatch_ID", type: "text", placeholder: "e.g. D001" },
    { name: "IUS_Plant_Name", type: "text", placeholder: "e.g. IUS_Digvijay" },
    { name: "Available_Stock_MT", type: "number", placeholder: "5000" },
    { name: "Dispatched_Quantity_MT", type: "number", placeholder: "100" },
    { name: "Dispatch_Date", type: "date" },
  ],
  transport: [
    { name: "Dispatch_ID", type: "text", placeholder: "e.g. D001" },
    { name: "Vehicle_Number", type: "text", placeholder: "GJ-01-XX-1234" },
    { name: "Route_Name", type: "text", placeholder: "Route_A" },
    { name: "Distance_KM", type: "number", placeholder: "150" },
    { name: "Start_Time", type: "datetime-local" },
    { name: "End_Time", type: "datetime-local" },
  ],
  receipt: [
    { name: "Dispatch_ID", type: "text", placeholder: "e.g. D001" },
    { name: "GUS_Plant_Name", type: "text", placeholder: "e.g. GUS_Surat" },
    { name: "Received_Quantity_MT", type: "number", placeholder: "98" },
    { name: "Receipt_Date", type: "date" },
  ],
};

export default function UploadPage() {
  const [mode, setMode] = useState<"upload" | "manual">("upload");
  const [type, setType] = useState("dispatch");

  // Upload State
  const [file, setFile] = useState<File | null>(null);

  // Manual State
  const [formData, setFormData] = useState<any>({});

  const [status, setStatus] = useState<
    "idle" | "uploading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (mode === "upload" && !file) return;
    // validation for manual? basic check

    setStatus("uploading");
    try {
      const payload = mode === "manual" ? formData : null;
      const res = await ingestData(file, payload, type);
      setStatus("success");
      setMessage(res.message);
      // Reset
      setFile(null);
      setFormData({});
    } catch (err: any) {
      console.error(err);
      setStatus("error");
      setMessage(err.response?.data?.error || "Operation failed");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Data Ingestion</h2>
        <p className="text-slate-400">
          Strict schema validation for Clinker movement datasets
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
        {/* Mode & Type Selection */}
        <div className="flex flex-col md:flex-row gap-6 mb-8 justify-between">
          <div className="flex-1 space-y-4">
            <label className="block text-sm font-medium text-slate-400">
              Dataset Type
            </label>
            <div className="flex gap-2">
              {["dispatch", "transport", "receipt"].map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setType(t);
                    setFormData({});
                  }}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                    type === t
                      ? "bg-blue-600 text-white"
                      : "bg-slate-800 text-slate-400 hover:bg-slate-750"
                  }`}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-4">
            <label className="block text-sm font-medium text-slate-400">
              Input Mode
            </label>
            <div className="flex bg-slate-800 rounded-lg p-1">
              <button
                onClick={() => setMode("upload")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md transition-all text-sm ${
                  mode === "upload"
                    ? "bg-slate-700 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <FileSpreadsheet size={16} /> Bulk Upload (CSV)
              </button>
              <button
                onClick={() => setMode("manual")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md transition-all text-sm ${
                  mode === "manual"
                    ? "bg-slate-700 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Keyboard size={16} /> Manual Entry
              </button>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="min-h-[300px]">
          {mode === "upload" ? (
            <div className="border-2 border-dashed border-slate-700 rounded-2xl p-10 text-center hover:bg-slate-800/50 transition-colors h-full flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                <UploadCloud size={32} className="text-blue-500" />
              </div>
              <h3 className="text-lg font-medium text-white mb-1">
                {file ? file.name : `Upload ${type.toUpperCase()} CSV`}
              </h3>
              <p className="text-sm text-slate-500 mb-6">
                Must match strict schema headers
              </p>

              <input
                type="file"
                accept=".csv"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg cursor-pointer transition-colors text-sm font-medium"
              >
                Choose File
              </label>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in">
              {SCHEMAS[type].map((field: any) => (
                <div key={field.name} className="space-y-1">
                  <label className="text-xs font-medium text-slate-400">
                    {field.name}
                  </label>
                  <input
                    type={field.type}
                    placeholder={field.placeholder}
                    value={formData[field.name] || ""}
                    onChange={(e) =>
                      handleInputChange(field.name, e.target.value)
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="mt-8">
          <button
            onClick={handleSubmit}
            disabled={status === "uploading" || (mode === "upload" && !file)}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:enabled:from-blue-500 hover:enabled:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-white font-medium shadow-lg shadow-blue-900/20 transition-all flex items-center justify-center gap-2"
          >
            {status === "uploading"
              ? "Processing..."
              : `Submit ${type.toUpperCase()} Data`}
          </button>
        </div>

        {/* Status Messages */}
        {status === "success" && (
          <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-3 text-emerald-400">
            <CheckCircle size={20} />
            <span>{message}</span>
          </div>
        )}
        {status === "error" && (
          <div className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-3 text-rose-400">
            <AlertCircle size={20} />
            <span>{message}</span>
          </div>
        )}
      </div>

      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
        <h4 className="flex items-center gap-2 font-medium text-slate-300 mb-4">
          <FileText size={18} className="text-blue-400" />
          Required Headers (Strict)
        </h4>
        <div className="font-mono text-xs text-slate-400 bg-slate-950 p-4 rounded-lg overflow-x-auto">
          {SCHEMAS[type].map((f: any) => f.name).join(", ")}
        </div>
      </div>
    </div>
  );
}
