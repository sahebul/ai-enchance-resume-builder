import React, { useState } from 'react';
import html2pdf from "html2pdf.js";
interface PersonalInfo {
    fullName: string;
    professionalTitle: string;
    email: string;
    phone: string;
    profileSummary: string;
}

interface Experience {
    id: number;
    jobTitle: string;
    company: string;
    startDate: string;
    endDate: string;
    description: string;
}

interface Education {
    id: number;
    degree: string;
    institution: string;
    startYear: string;
    endYear: string;
    description: string;
}

interface PreviewPageProps {
    personalInfo: PersonalInfo;
    experiences: Experience[];
    educations: Education[];
    skills: string;
    onBack: () => void;
}

interface ResumeTheme {
    id: string;
    name: string;
    primaryClass: string;
    textClass: string;
    borderClass: string;
    bgLightClass: string;
    badgeClass: string;
    hexColor: string;
}

const THEMES: ResumeTheme[] = [
    {
        id: 'indigo',
        name: 'Cool Indigo',
        primaryClass: 'bg-indigo-600',
        textClass: 'text-indigo-600',
        borderClass: 'border-indigo-600',
        bgLightClass: 'bg-indigo-50/70',
        badgeClass: 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100',
        hexColor: '#4f46e5'
    },
    {
        id: 'emerald',
        name: 'Forest Emerald',
        primaryClass: 'bg-emerald-600',
        textClass: 'text-emerald-600',
        borderClass: 'border-emerald-600',
        bgLightClass: 'bg-emerald-50/70',
        badgeClass: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
        hexColor: '#059669'
    },
    {
        id: 'rose',
        name: 'Rose Petal',
        primaryClass: 'bg-rose-600',
        textClass: 'text-rose-600',
        borderClass: 'border-rose-600',
        bgLightClass: 'bg-rose-50/70',
        badgeClass: 'bg-rose-50 text-rose-700 hover:bg-rose-100',
        hexColor: '#e11d48'
    },
    {
        id: 'amber',
        name: 'Royal Amber',
        primaryClass: 'bg-amber-600',
        textClass: 'text-amber-600',
        borderClass: 'border-amber-600',
        bgLightClass: 'bg-amber-50/70',
        badgeClass: 'bg-amber-50 text-amber-700 hover:bg-amber-100',
        hexColor: '#d97706'
    },
    {
        id: 'slate',
        name: 'Chic Slate',
        primaryClass: 'bg-slate-800',
        textClass: 'text-slate-800',
        borderClass: 'border-slate-800',
        bgLightClass: 'bg-slate-100',
        badgeClass: 'bg-slate-100 text-slate-800 hover:bg-slate-200',
        hexColor: '#1e293b'
    }
];

const PreviewPage: React.FC<PreviewPageProps> = ({
    personalInfo,
    experiences,
    educations,
    skills,
    onBack
}) => {
    const [selectedTheme, setSelectedTheme] = useState<ResumeTheme>(THEMES[0]);

    // ---------- AI ENHANCER STATES ----------
    const [enhancedData, setEnhancedData] = useState<any>(null);
    const [isEnhancing, setIsEnhancing] = useState<boolean>(false);
    const [showEnhanced, setShowEnhanced] = useState<boolean>(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const handleExportPDF = async () => {
        // Get the outermost DOM node of your preview
        const previewElement = document.getElementById('resume-preview');

        if (!previewElement) return;

        // Extract the HTML, including all inline styles (React applies those automatically)
        const htmlContent = previewElement.outerHTML;

        // Wrap it in a complete HTML document with proper <head> for fonts etc.
        // (If you have global CSS or font imports, include them here)
        const fullHTML = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <!-- Inject Tailwind CSS for PDF rendering -->
            <script src="https://cdn.tailwindcss.com"></script>
            <!-- Inject FontAwesome for icons -->
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
            <style>
            /* Any global resets that normally come from your app */
            body { 
                margin: 0; 
                padding: 0; 
                font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif;
            }
            @page { size: A4; margin: 0; }
            * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            </style>
        </head>
        <body>
            ${htmlContent}
        </body>
        </html>
    `;

        // Send it to the backend
        const response = await fetch('http://127.0.0.1:8000/api/generate-resume-pdf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ html: fullHTML }),
        });

        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'resume.pdf';
            a.click();
            window.URL.revokeObjectURL(url);
        }
    };
    const handleEnhanceResume = async () => {
        setIsEnhancing(true);
        setErrorMsg(null);
        try {
            const rawResume = {
                personalInfo,
                experiences,
                educations,
                skills
            };

            const response = await fetch("http://127.0.0.1:8000/api/generate", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(rawResume)
            });

            if (!response.ok) {
                const errJson = await response.json().catch(() => ({}));
                throw new Error(errJson.detail || "Failed to connect to the resume enhancement microservice.");
            }

            const data = await response.json();
            setEnhancedData(data);
            setShowEnhanced(true);
        } catch (err: any) {
            console.error(err);
            setErrorMsg(err.message || "Failed to make contact with uvicorn server on port 8000. Please start it.");
        } finally {
            setIsEnhancing(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    // Get initials for profile monogram
    const getInitials = (name: string) => {
        if (!name) return 'RE';
        return name
            .split(' ')
            .map(part => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
    };

    // Dynamically choose standard input or AI enhanced copy
    const activeData = showEnhanced && enhancedData ? enhancedData : {
        personalInfo,
        experiences,
        educations,
        skills
    };

    const skillList = (activeData.skills || "")
        .split(',')
        .map((s: string) => s.trim())
        .filter((s: string) => s.length > 0);

    return (
        <div className="min-h-screen bg-[#f8fafc] pb-16 font-sans antialiased print:bg-white print:p-0">
            {/* PRINT OPTIMIZATION STYLE */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    body {
                        background-color: white !important;
                        color: black !important;
                        font-size: 12pt !important;
                        margin: 0 !important;
                        padding: 0 !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                    .print-shadow-none {
                        box-shadow: none !important;
                        border: none !important;
                        padding: 0 !important;
                        margin: 0 !important;
                        max-width: 100% !important;
                    }
                    .print-avoid-break {
                        page-break-inside: avoid !important;
                    }
                }
            `}} />

            {/* TOP BAR / CONTROL MENU */}
            <header className="no-print sticky top-0 z-40 w-full border-b border-gray-200 bg-white/80 backdrop-blur-md py-4 px-6 shadow-sm">
                <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    {/* Back Button */}
                    <button
                        onClick={onBack}
                        className="group flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 rounded-xl text-sm font-medium transition shadow-sm"
                    >
                        <i className="fas fa-chevron-left text-xs group-hover:-translate-x-0.5 transition-transform"></i>
                        Back to Editor
                    </button>

                    {/* AI RESUME ENHANCER ACTION */}
                    <div className="flex items-center gap-3 bg-indigo-50/60 border border-indigo-100 rounded-2xl px-4 py-2">
                        {enhancedData ? (
                            <div className="flex items-center gap-3">
                                <span className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
                                    <i className="fas fa-wand-magic-sparkles text-amber-500 animate-pulse"></i>
                                    AI Enhanced Mode:
                                </span>
                                <button
                                    onClick={() => setShowEnhanced(!showEnhanced)}
                                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-250 ease-in-out focus:outline-none ${showEnhanced ? 'bg-indigo-600' : 'bg-gray-300'
                                        }`}
                                    title={showEnhanced ? "Showing AI Rewritten Version" : "Showing Original Input"}
                                >
                                    <span
                                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-250 ease-in-out ${showEnhanced ? 'translate-x-5' : 'translate-x-0'
                                            }`}
                                    />
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={handleEnhanceResume}
                                disabled={isEnhancing}
                                className={`flex items-center gap-2 text-xs font-bold text-white px-4 py-2 rounded-xl transition shadow-md ${isEnhancing
                                    ? 'bg-indigo-400 cursor-wait'
                                    : 'bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 active:scale-95'
                                    }`}
                            >
                                {isEnhancing ? (
                                    <>
                                        <i className="fas fa-spinner fa-spin mr-1"></i>
                                        Polishing Details...
                                    </>
                                ) : (
                                    <>
                                        <i className="fas fa-wand-magic-sparkles text-amber-300 mr-0.5"></i>
                                        AI Enhance Resume
                                    </>
                                )}
                            </button>
                        )}
                    </div>

                    {/* Theme & Print controls */}
                    <div className="flex items-center gap-4 flex-wrap justify-center">
                        {/* Theme Toggles */}
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mr-1">Theme:</span>
                            <div className="flex items-center gap-1.5">
                                {THEMES.map(theme => (
                                    <button
                                        key={theme.id}
                                        onClick={() => setSelectedTheme(theme)}
                                        className={`w-6 h-6 rounded-full ${theme.primaryClass} relative flex items-center justify-center transition-all ${selectedTheme.id === theme.id ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110' : 'hover:scale-105 opacity-80 hover:opacity-100'
                                            }`}
                                        title={theme.name}
                                    >
                                        {selectedTheme.id === theme.id && (
                                            <i className="fas fa-check text-[10px] text-white"></i>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Print/Download PDF Button */}
                        <button
                            onClick={handleExportPDF}
                            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl text-sm transition shadow-md hover:shadow-lg"
                        >
                            <i className="fas fa-print"></i>
                            Print / PDF
                        </button>
                    </div>
                </div>
            </header>

            {/* Error Message Box */}
            {errorMsg && (
                <div className="no-print max-w-4xl mx-auto mt-6 px-4">
                    <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl flex items-center justify-between gap-3 shadow-sm animate-fade-in">
                        <span className="flex items-center gap-2">
                            <i className="fas fa-exclamation-circle text-red-500"></i>
                            {errorMsg}
                        </span>
                        <button onClick={() => setErrorMsg(null)} className="text-red-500 hover:text-red-800 transition font-bold text-xs uppercase tracking-wider">
                            Dismiss
                        </button>
                    </div>
                </div>
            )}

            {/* RESUME VIEWER */}
            <div id="resume-preview">
                <main className="max-w-4xl mx-auto mt-8 px-4 print:mt-0 print:px-0">
                    {/* Physical sheet simulation */}
                    <article className="print-shadow-none bg-white rounded-2xl border border-gray-100 shadow-2xl p-8 md:p-12 transition-all duration-300 min-h-[1050px] relative overflow-hidden">
                        {/* Visual accent top bar */}
                        <div className={`absolute top-0 left-0 right-0 h-2 ${selectedTheme.primaryClass}`} />

                        {/* AI Generation Loader Mask */}
                        {isEnhancing && (
                            <div className="absolute inset-0 bg-white/75 backdrop-blur-[2px] z-30 flex flex-col items-center justify-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-indigo-50 shadow-inner flex items-center justify-center text-indigo-600 animate-spin text-2xl">
                                    <i className="fas fa-wand-magic-sparkles text-amber-500"></i>
                                </div>
                                <p className="text-sm font-bold text-gray-700 animate-pulse">AI is rewriting your resume details...</p>
                                <p className="text-xs text-gray-400">Polishing summaries, strengthening role accomplishments, standardising skills</p>
                            </div>
                        )}

                        {/* HEADER SECTION */}
                        <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-gray-100">
                            <div className="space-y-2 flex-1">
                                <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
                                    {activeData.personalInfo.fullName || 'Full Name'}
                                </h1>
                                <p className={`text-lg font-semibold tracking-wide ${selectedTheme.textClass}`}>
                                    {activeData.personalInfo.professionalTitle || 'Professional Title'}
                                </p>

                                {/* Contact Details */}
                                <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-sm text-gray-500 font-medium">
                                    {activeData.personalInfo.email && (
                                        <span className="flex items-center gap-2">
                                            <i className={`far fa-envelope ${selectedTheme.textClass}`}></i>
                                            {activeData.personalInfo.email}
                                        </span>
                                    )}
                                    {activeData.personalInfo.phone && (
                                        <span className="flex items-center gap-2">
                                            <i className={`fas fa-phone-alt ${selectedTheme.textClass}`}></i>
                                            {activeData.personalInfo.phone}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Beautiful Monogram Badge */}
                            <div className={`hidden sm:flex w-20 h-20 rounded-2xl ${selectedTheme.primaryClass} items-center justify-center text-white text-3xl font-bold shadow-md`}>
                                {getInitials(activeData.personalInfo.fullName)}
                            </div>
                        </header>

                        {/* PROFILE SUMMARY */}
                        {activeData.personalInfo.profileSummary && (
                            <section className="py-6 border-b border-gray-100 print-avoid-break">
                                <h2 className={`text-xs font-bold uppercase tracking-widest ${selectedTheme.textClass} mb-3 flex items-center gap-2`}>
                                    <i className="far fa-user-circle"></i> Profile Summary
                                </h2>
                                <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                                    {activeData.personalInfo.profileSummary}
                                </p>
                            </section>
                        )}

                        {/* DETAILED COLUMNS */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 print:grid-cols-3 gap-8 py-6">

                            {/* LEFT/RIGHT CONTENT SPLIT */}
                            <div className="lg:col-span-2 print:col-span-2 space-y-8">

                                {/* WORK EXPERIENCE */}
                                <section className="space-y-5 print-avoid-break">
                                    <h2 className={`text-xs font-bold uppercase tracking-widest ${selectedTheme.textClass} flex items-center gap-2`}>
                                        <i className="fas fa-briefcase"></i> Work Experience
                                    </h2>

                                    {activeData.experiences?.length === 0 ? (
                                        <p className="text-gray-400 text-sm italic">No experience records listed.</p>
                                    ) : (
                                        <div className="relative border-l-2 border-gray-100 pl-5 ml-2.5 space-y-8">
                                            {activeData.experiences?.map((exp: any) => (
                                                <div key={exp.id} className="relative group print-avoid-break">
                                                    {/* Timeline Node */}
                                                    <span className={`absolute -left-[27px] top-1.5 w-3 h-3 rounded-full border-2 border-white ring-4 ring-white ${selectedTheme.primaryClass} transition-transform group-hover:scale-125`}></span>

                                                    <div className="space-y-1">
                                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                                                            <h3 className="text-base font-bold text-gray-800">
                                                                {exp.jobTitle || 'Job Title'}
                                                            </h3>
                                                            <span className="text-xs bg-gray-100 text-gray-500 font-semibold px-2 py-0.5 rounded-md h-fit whitespace-nowrap">
                                                                {exp.startDate || 'Start'} — {exp.endDate || 'End'}
                                                            </span>
                                                        </div>
                                                        <p className={`text-sm font-semibold ${selectedTheme.textClass}`}>
                                                            {exp.company || 'Company'}
                                                        </p>
                                                        {exp.description && (
                                                            <p className="text-gray-600 text-sm mt-2 leading-relaxed whitespace-pre-line">
                                                                {exp.description}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </section>

                                {/* EDUCATION */}
                                <section className="space-y-5 print-avoid-break">
                                    <h2 className={`text-xs font-bold uppercase tracking-widest ${selectedTheme.textClass} flex items-center gap-2`}>
                                        <i className="fas fa-graduation-cap"></i> Education
                                    </h2>

                                    {activeData.educations.length === 0 ? (
                                        <p className="text-gray-400 text-sm italic">No education records listed.</p>
                                    ) : (
                                        <div className="relative border-l-2 border-gray-100 pl-5 ml-2.5 space-y-8">
                                            {activeData.educations.map((edu: any) => (
                                                <div key={edu.id} className="relative group print-avoid-break">
                                                    {/* Timeline Node */}
                                                    <span className={`absolute -left-[27px] top-1.5 w-3 h-3 rounded-full border-2 border-white ring-4 ring-white ${selectedTheme.primaryClass} transition-transform group-hover:scale-125`}></span>

                                                    <div className="space-y-1">
                                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                                                            <h3 className="text-base font-bold text-gray-800">
                                                                {edu.degree || 'Degree / Diploma'}
                                                            </h3>
                                                            <span className="text-xs bg-gray-100 text-gray-500 font-semibold px-2 py-0.5 rounded-md h-fit whitespace-nowrap">
                                                                {edu.startYear || 'Start'} — {edu.endYear || 'End'}
                                                            </span>
                                                        </div>
                                                        <p className={`text-sm font-semibold ${selectedTheme.textClass}`}>
                                                            {edu.institution || 'Institution'}
                                                        </p>
                                                        {edu.description && (
                                                            <p className="text-gray-600 text-sm mt-1 leading-relaxed">
                                                                {edu.description}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </section>

                            </div>

                            {/* SIDEBAR COL (e.g. SKILLS & METADATA) */}
                            <div className="space-y-8">

                                {/* CORE COMPETE/SKILLS */}
                                <section className="space-y-4 print-avoid-break">
                                    <h2 className={`text-xs font-bold uppercase tracking-widest ${selectedTheme.textClass} flex items-center gap-2 pb-2 border-b border-gray-100`}>
                                        <i className="fas fa-star text-sm"></i> Core Skills
                                    </h2>

                                    {skillList.length === 0 ? (
                                        <p className="text-gray-400 text-sm italic">No skills listed.</p>
                                    ) : (
                                        <div className="flex flex-wrap gap-2 pt-1">
                                            {skillList.map((skill: string, idx: number) => (
                                                <span
                                                    key={idx}
                                                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors duration-200 ${selectedTheme.badgeClass}`}
                                                >
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </section>

                                {/* EXTRA INFO BLOCK */}
                                <section className={`p-5 rounded-2xl ${selectedTheme.bgLightClass} border border-transparent hover:border-gray-200/50 transition-all duration-300 print-avoid-break`}>
                                    <h3 className={`text-sm font-bold uppercase tracking-wider ${selectedTheme.textClass} mb-3 flex items-center gap-2`}>
                                        <i className="fas fa-magic"></i> Quick Summary
                                    </h3>
                                    <ul className="text-xs space-y-2.5 text-gray-600 font-medium">
                                        <li className="flex justify-between">
                                            <span>Total Roles:</span>
                                            <span className="font-bold text-gray-800">{activeData.experiences?.length}</span>
                                        </li>
                                        <li className="flex justify-between">
                                            <span>Education Degrees:</span>
                                            <span className="font-bold text-gray-800">{activeData.educations?.length}</span>
                                        </li>
                                        <li className="flex justify-between">
                                            <span>Skills Counted:</span>
                                            <span className="font-bold text-gray-800">{skillList?.length}</span>
                                        </li>
                                    </ul>
                                </section>

                            </div>

                        </div>

                        {/* Small brand print token */}
                        <div className="absolute bottom-4 right-6 text-[9px] text-gray-300 font-bold tracking-widest uppercase">
                            Built with ResumeElite
                        </div>
                    </article>
                </main>
            </div>
        </div>
    );
};

export default PreviewPage;
