import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

function UserDetails() {

  const { id } = useParams();
  const [data, setData] = useState(null);

 useEffect(() => {
  axios.get(`http://localhost:3001/api/teachers/form/${id}`)
    .then(res => {
      console.log("DATA:", res.data);

      if (Array.isArray(res.data)) {
        setData(res.data[0]);   // 🔥 FIX
      } else {
        setData(res.data);
      }
    })
    .catch(err => console.log(err));
}, [id]);

 if (!data) {
  return <p className="text-center mt-10">Loading...</p>;
}

  const updateStatus = (status) => {
  axios.put(`http://localhost:3001/api/teachers/form/status/${id}`, { status })
    .then(() => {
      alert("Status Updated");
    })
    .catch(err => console.log(err));
};

  return (
  <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-slate-100 to-blue-50">

    <div className="bg-white shadow-2xl rounded-2xl p-8 w-[400px]">

      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        Teacher Details
      </h2>

      <div className="space-y-2 text-gray-700">

        <p><b>Name:</b> {data.name || "N/A"}</p>
        <p><b>Subject:</b> {data.subject || "N/A"}</p>
        <p><b>Phone:</b> {data.phone || "N/A"}</p>
        <p><b>Qualification:</b> {data.qualification || "N/A"}</p>
        <p><b>Experience:</b> {data.experience || "N/A"} years</p>
        <p><b>Address:</b> {data.address || "N/A"}</p>

      </div>

      {data.certificate && (
        <img
          src={`http://localhost:3001/uploads/${data.certificate}`}
          className="mt-4 w-full h-40 object-cover rounded-lg"
        />
      )}

      <div className="flex gap-4 mt-6">

        <button
          onClick={() => updateStatus("approved")}
          className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg"
        >
          Approve
        </button>

        <button
          onClick={() => updateStatus("rejected")}
          className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg"
        >
          Reject
        </button>

      </div>

    </div>
  </div>
);
}

export default UserDetails;