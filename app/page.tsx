"use client";

import { useState } from "react";
// import { saveAs } from "file-saver"; // For optional PDF/Download

export default function Home() {
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");
    setResult("");

    // Validation
    if (!description.trim()) {
      setError("Please enter a description of the incident.");
      return;
    }
    if (!file) {
      setError("Please upload a log file.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("description", description);
      formData.append("logfile", file);

      const res = await fetch("http://localhost:5000/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setResult(data.result);
      } else {
        setError(data.error || "Something went wrong");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  // const handleDownload = () => {
  //   if (!result) return;
  //   const blob = new Blob([result], { type: "text/plain;charset=utf-8" });
  //   saveAs(blob, "incident-report.txt");
  // };

  const handleDownload = () => {
    if (!result) return;

    const blob = new Blob([result], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "incident-report.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
 };


  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-100 to-gray-200 p-10 font-sans">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-2xl p-8 space-y-6">
        {/* Header */}
        <h1 className="text-4xl font-extrabold text-center bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 mb-6">
          🚀 AI Ops Copilot
        </h1>

        {/* Error message */}
        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg shadow-sm animate-pulse">
            {error}
          </div>
        )}

        {/* Form */}
        <div className="space-y-4">
          <textarea
            placeholder="Describe the incident..."
            className="w-full border border-gray-300 p-4 rounded-lg text-gray-800 focus:ring-2 focus:ring-blue-400 focus:outline-none transition"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {/* Drag & Drop file upload */}
          {/* <div className="border-2 border-dashed border-gray-300 p-4 rounded-lg text-center text-gray-600 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition">
            <input
              type="file"
              className="w-full h-full opacity-0 absolute cursor-pointer"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            {file ? (
              <span>📄 {file.name}</span>
            ) : (
              <span>Drag & drop a server log here, or click to upload</span>
            )}
          </div> */}

          <label className="relative block border-2 border-dashed border-gray-300 p-4 rounded-lg text-center text-gray-600 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition">
            <input
              type="file"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            {file ? (
              <span>📄 {file.name}</span>
            ) : (
              <span>Drag & drop a server log here, or click to upload</span>
            )}
          </label>


          {/* Analyze Button */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full py-3 rounded-xl font-semibold text-white shadow-md transition-all ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            } flex justify-center items-center gap-2`}
          >
            {loading && (
              <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8H4z"
                ></path>
              </svg>
            )}
            {loading ? "Analyzing..." : "Analyze Incident"}
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="mt-6 space-y-4">
            <div className="flex justify-end">
              <button
                onClick={handleDownload}
                className="bg-green-600 text-white px-4 py-2 rounded-lg shadow hover:bg-green-700 transition"
              >
                Download Report
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {result.split("\n\n").map((section, idx) => (
                <div
                  key={idx}
                  className="bg-gray-50 p-4 rounded-lg shadow-inner border-l-4 border-blue-600 animate-fade-in"
                >
                  {section.split("\n").map((line, i) => {
                    const headingMatch = line.match(
                      /^(SUMMARY:|ROOT CAUSE:|FIX STEPS:|INCIDENT REPORT:)/
                    );
                    if (headingMatch) {
                      const color =
                        line.includes("SUMMARY")
                          ? "blue"
                          : line.includes("ROOT CAUSE")
                          ? "red"
                          : line.includes("FIX STEPS")
                          ? "green"
                          : "purple";
                      return (
                        <h2
                          key={i}
                          className={`text-lg font-bold text-${color}-700 mt-2 mb-1 flex items-center gap-2`}
                        >
                          {color === "green" && "✅"}
                          {color === "red" && "⚠️"}
                          {color === "purple" && "📋"}
                          {color === "blue" && "📝"}
                          {line}
                        </h2>
                      );
                    } else {
                      return (
                        <p key={i} className="text-gray-800">
                          {line}
                        </p>
                      );
                    }
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}




// "use client";

// import { useState } from "react";

// export default function Home() {
//   const [description, setDescription] = useState("");
//   const [file, setFile] = useState<File | null>(null);
//   const [result, setResult] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const handleSubmit = async () => {
//     setError("");
//     setResult("");

//     // Validation
//     if (!description.trim()) {
//       setError("Please enter a description of the incident.");
//       return;
//     }
//     if (!file) {
//       setError("Please upload a log file.");
//       return;
//     }

//     setLoading(true);

//     try {
//       const formData = new FormData();
//       formData.append("description", description);
//       formData.append("logfile", file);

//       const res = await fetch("http://localhost:5000/analyze", {
//         method: "POST",
//         body: formData,
//       });

//       const data = await res.json();

//       if (res.ok) {
//         setResult(data.result);
//       } else {
//         setError(data.error || "Something went wrong");
//       }
//     } catch (err) {
//       console.error(err);
//       setError("Failed to connect to the server.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-100 p-10">
//       <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-md">
//         <h1 className="text-3xl font-bold mb-6 text-center">AI Ops Copilot</h1>

//         {error && (
//           <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
//             {error}
//           </div>
//         )}

//         <textarea
//           placeholder="Describe the incident..."
//           className="w-full border p-3 rounded mb-4"
//           rows={4}
//           value={description}
//           onChange={(e) => setDescription(e.target.value)}
//         />

//         <input
//           type="file"
//           className="mb-4"
//           onChange={(e) => setFile(e.target.files?.[0] || null)}
//         />

//         <button
//           onClick={handleSubmit}
//           disabled={loading}
//           className={`w-full py-3 rounded-lg font-semibold text-white ${
//             loading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
//           }`}
//         >
//           {loading ? "Analyzing..." : "Analyze Incident"}
//         </button>

//         {result && (
//           <div className="mt-6 bg-gray-50 p-6 rounded-lg shadow-inner whitespace-pre-line">
//             {result.split("\n\n").map((section, idx) => (
//               <div key={idx} className="mb-4">
//                 {section.split("\n").map((line, i) => {
//                   const headingMatch = line.match(/^(SUMMARY:|ROOT CAUSE:|FIX STEPS:|INCIDENT REPORT:)/);
//                   if (headingMatch) {
//                     return (
//                       <h2 key={i} className="text-lg font-bold text-blue-700 mt-2 mb-1">
//                         {line}
//                       </h2>
//                     );
//                   } else {
//                     return <p key={i} className="text-gray-800">{line}</p>;
//                   }
//                 })}
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }




// "use client";
// import { useState } from "react";

// export default function Home() {
//   const [description, setDescription] = useState("");
//   const [file, setFile] = useState<File | null>(null);

//   const handleSubmit = async () => {
//     const formData = new FormData();
//     formData.append("description", description);
//     if (file) formData.append("logfile", file);

//     const res = await fetch("http://localhost:5000/analyze", {
//       method: "POST",
//       body: formData,
//     });

//     const data = await res.json();
//     alert(data.result);
//   };

//   return (
//     <div className="min-h-screen bg-gray-100 p-10">
//       <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-md">
//         <h1 className="text-3xl font-bold mb-6 text-center">AI Ops Copilot</h1>

//         <textarea
//           placeholder="Describe the incident..."
//           className="w-full border p-3 rounded mb-4"
//           rows={4}
//           onChange={(e) => setDescription(e.target.value)}
//         />

//         <input
//           type="file"
//           className="mb-4"
//           onChange={(e) => setFile(e.target.files?.[0] || null)}
//         />

//         <button onClick={handleSubmit} className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold">
//           Analyze Incident
//         </button>

//       </div>
//     </div>
//   );
// }





// import Image from "next/image";

// export default function Home() {
//   return (
//     <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
//       <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
//         <Image
//           className="dark:invert"
//           src="/next.svg"
//           alt="Next.js logo"
//           width={100}
//           height={20}
//           priority
//         />
//         <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
//           <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
//             To get started, edit the page.tsx file.
//           </h1>
//           <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
//             Looking for a starting point or more instructions? Head over to{" "}
//             <a
//               href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
//               className="font-medium text-zinc-950 dark:text-zinc-50"
//             >
//               Templates
//             </a>{" "}
//             or the{" "}
//             <a
//               href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
//               className="font-medium text-zinc-950 dark:text-zinc-50"
//             >
//               Learning
//             </a>{" "}
//             center.
//           </p>
//         </div>
//         <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
//           <a
//             className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc] md:w-[158px]"
//             href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
//             target="_blank"
//             rel="noopener noreferrer"
//           >
//             <Image
//               className="dark:invert"
//               src="/vercel.svg"
//               alt="Vercel logomark"
//               width={16}
//               height={16}
//             />
//             Deploy Now
//           </a>
//           <a
//             className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-5 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a] md:w-[158px]"
//             href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
//             target="_blank"
//             rel="noopener noreferrer"
//           >
//             Documentation
//           </a>
//         </div>
//       </main>
//     </div>
//   );
// }
