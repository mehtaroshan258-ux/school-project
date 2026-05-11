import { useState } from "react";
import axios from "axios";

function TeacherForm() {

  const [form, setForm] = useState({
    name: "",
    subject: "",
    phone: "",
    qualification: "",
    experience: "",
    address: "",
    gender: "",
    dob: ""
  });

  const [certificate, setCertificate] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");
  const user_id = localStorage.getItem("user_id");

  // 🔥 INPUT CHANGE
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 🔥 FILE
  const handleFile = (e) => {
    setCertificate(e.target.files[0]);
  };

  // 🔥 SUBMIT
  const handleSubmit = async () => {

    if (!form.name || !form.subject || !form.phone || !form.qualification) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      Object.keys(form).forEach((key) => {
        if (key === "experience") {
          formData.append(key, parseInt(form[key] || 0)); // ✅ FIX
        } else {
          formData.append(key, form[key]);
        }
      });

      formData.append("user_id", user_id);

      if (certificate) {
        formData.append("certificate", certificate);
      }

      await axios.post(
        "http://localhost:3001/api/teachers/form",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        }
      );

      setSubmitted(true);

    } catch (err) {
      console.log(err);
      alert("Error submitting form");
    } finally {
      setLoading(false);
    }
  };

  // ✅ AFTER SUBMIT
  if (submitted) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <div className="bg-white p-6 rounded-xl shadow text-center">
          <h2 className="text-xl font-semibold text-yellow-600">
            Wait until principal approves your account
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-indigo-100 to-purple-100 p-4">

      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-lg">

        <h2 className="text-2xl font-bold mb-6 text-center text-indigo-600">
          Teacher Profile Form
        </h2>

        <div className="grid grid-cols-2 gap-4">

          <input
            name="name"
            placeholder="Full Name"
            className="input"
            onChange={handleChange}
          />

          <input
            name="subject"
            placeholder="Subject"
            className="input"
            onChange={handleChange}
          />

          <input
            name="phone"
            placeholder="Phone"
            className="input"
            onChange={handleChange}
          />

          <input
            name="qualification"
            placeholder="Qualification"
            className="input"
            onChange={handleChange}
          />

          <input
            name="experience"
            type="number"
            placeholder="Experience (years)"
            className="input"
            onChange={handleChange}
          />

          <input
            name="dob"
            type="date"
            className="input"
            onChange={handleChange}
          />

          <select
            name="gender"
            className="input"
            onChange={handleChange}
          >
            <option value="">Select Gender</option>
            <option>Male</option>
            <option>Female</option>
          </select>

          <input
            name="address"
            placeholder="Address"
            className="input col-span-2"
            onChange={handleChange}
          />

        </div>

        {/* FILE */}
        <div className="mt-4">
          <label className="block mb-1 text-sm font-medium text-gray-600">
            Upload Certificate
          </label>

          <input
            type="file"
            onChange={handleFile}
            className="w-full border p-2 rounded"
          />
        </div>

        {/* BUTTON */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full mt-6 bg-indigo-500 text-white py-2 rounded-lg hover:bg-indigo-600 transition"
        >
          {loading ? "Submitting..." : "Submit Form"}
        </button>

      </div>

      {/* 🔥 CUSTOM INPUT STYLE */}
      <style>
        {`
          .input {
            border: 1px solid #ddd;
            padding: 10px;
            border-radius: 8px;
            outline: none;
            transition: 0.2s;
          }

          .input:focus {
            border-color: #6366f1;
            box-shadow: 0 0 0 2px rgba(99,102,241,0.2);
          }
        `}
      </style>

    </div>
  );
}

export default TeacherForm;