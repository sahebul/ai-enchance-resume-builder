import React, { useState } from 'react';
import PreviewPage from './PreviewPage';

const ResumePage = () => {
    // ---------- ACTIVE VIEW ----------
    const [view, setView] = useState<"edit" | "preview">("edit");

    // ---------- TOAST/NOTIFICATION STATE ----------
    const [notification, setNotification] = useState<{ message: string; type: "success" | "info" } | null>(null);

    const showNotification = (message: string, type: "success" | "info" = "success") => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    // --- Navigation Handlers ---
    const handleSaveAndNext = (nextTab: string) => {
        showNotification("Progress saved successfully!");
        setActiveTab(nextTab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleBack = (prevTab: string) => {
        setActiveTab(prevTab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handlePreview = () => {
        showNotification("Generating resume preview...");
        setTimeout(() => {
            setView("preview");
        }, 500);
    };

    const handleSubmit = () => {
        showNotification("Resume submitted and saved!");
        setTimeout(() => {
            setView("preview");
        }, 500);
    };

    // ---------- PERSONAL INFO STATE (matches screenshot fields) ----------
    const [personalInfo, setPersonalInfo] = useState({
        fullName: "Johnathan Doe",
        professionalTitle: "Senior Product Designer",
        email: "john.doe@resumeelite.co",
        phone: "+1 (555) 000-0000",
        profileSummary: "Award-winning Senior Product Designer with 9+ years of experience crafting digital products that balance user needs and business goals. Passionate about design systems, accessibility, and cross-functional collaboration. Proven track record of leading design initiatives from concept to launch in fast-paced environments."
    });

    // ---------- EXPERIENCE STATE (array) ----------
    const [experiences, setExperiences] = useState([
        { id: 1, jobTitle: "Lead Product Designer", company: "CreativeStudio", startDate: "Jan 2021", endDate: "Present", description: "Lead design for core product, increased user engagement by 34% through redesign." },
        { id: 2, jobTitle: "UI/UX Designer", company: "Digital Wave", startDate: "Jun 2018", endDate: "Dec 2020", description: "Designed mobile apps and dashboards; collaborated with product managers." }
    ]);

    // ---------- EDUCATION STATE (array) ----------
    const [educations, setEducations] = useState([
        { id: 1, degree: "BFA in Graphic Design", institution: "Rhode Island School of Design", startYear: "2014", endYear: "2018", description: "Graduated with honors, focus on interactive design." },
        { id: 2, degree: "Certification in UX", institution: "Google UX Design", startYear: "2020", endYear: "2021", description: "Hands-on design thinking & prototyping." }
    ]);

    // ---------- SKILLS STATE (comma separated string for simplicity) ----------
    const [skills, setSkills] = useState("Product Design, UX Research, Figma, Adobe Creative Suite, Prototyping, Design Systems, User Testing, Wireframing");

    // ---------- ACTIVE TAB (left sidebar tabs) ----------
    const [activeTab, setActiveTab] = useState("personal");  // personal, experience, education, skills

    // --- Helper functions for Experience CRUD ---
    const addExperience = () => {
        const newId = Date.now();
        setExperiences(prev => [...prev, {
            id: newId,
            jobTitle: "",
            company: "",
            startDate: "",
            endDate: "",
            description: ""
        }]);
    };

    const updateExperience = (id: number, field: string, value: string) => {
        setExperiences(prev => prev.map(exp => exp.id === id ? { ...exp, [field]: value } : exp));
    };

    const deleteExperience = (id: number) => {
        setExperiences(prev => prev.filter(exp => exp.id !== id));
    };

    // --- Education CRUD ---
    const addEducation = () => {
        const newId = Date.now();
        setEducations(prev => [...prev, {
            id: newId,
            degree: "",
            institution: "",
            startYear: "",
            endYear: "",
            description: ""
        }]);
    };

    const updateEducation = (id: number, field: string, value: string) => {
        setEducations(prev => prev.map(edu => edu.id === id ? { ...edu, [field]: value } : edu));
    };

    const deleteEducation = (id: number) => {
        setEducations(prev => prev.filter(edu => edu.id !== id));
    };

    // --- Personal info change handler ---
    const handlePersonalChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setPersonalInfo(prev => ({ ...prev, [name]: value }));
    };

    // --- Profile summary character count ---
    const profileSummaryLength = personalInfo.profileSummary.length;
    const maxSummaryChars = 500;
    const remainingChars = maxSummaryChars - profileSummaryLength;

    // --- Skills handler ---
    const handleSkillsChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setSkills(e.target.value);
    };

    // Render tabs content based on activeTab
    const renderTabContent = () => {
        switch (activeTab) {
            case "personal":
                return (
                    <div className="space-y-6">
                        <div className="border-b border-gray-100 pb-2 mb-2">
                            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2"><i className="fas fa-user-circle text-indigo-500"></i> Personal Information</h2>
                            <p className="text-xs text-gray-400 mt-1">Start with your contact details so employers know how to reach you.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">FULL NAME</label>
                                <input type="text" name="fullName" value={personalInfo.fullName} onChange={handlePersonalChange} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-indigo-300 transition" placeholder="John Doe" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">PROFESSIONAL TITLE</label>
                                <input type="text" name="professionalTitle" value={personalInfo.professionalTitle} onChange={handlePersonalChange} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-indigo-300 transition" placeholder="Senior Designer" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">EMAIL ADDRESS</label>
                                <input type="email" name="email" value={personalInfo.email} onChange={handlePersonalChange} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-indigo-300 transition" placeholder="hello@example.com" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">PHONE NUMBER</label>
                                <input type="tel" name="phone" value={personalInfo.phone} onChange={handlePersonalChange} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-indigo-300 transition" placeholder="+1 (555) 000-0000" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">PROFILE SUMMARY</label>
                            <textarea name="profileSummary" rows={4} maxLength={maxSummaryChars} value={personalInfo.profileSummary} onChange={handlePersonalChange} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-indigo-300 transition resize-y" placeholder="Briefly describe your career goals and what you bring to the table..."></textarea>
                            <div className="flex justify-between items-center mt-2 text-xs">
                                <span className={`${remainingChars < 50 ? 'text-amber-600' : 'text-gray-400'}`}>
                                    <i className="far fa-keyboard mr-1"></i> {profileSummaryLength} / {maxSummaryChars} characters
                                </span>
                                {remainingChars < 30 && remainingChars >= 0 && <span className="text-amber-500">⚠️ Almost at limit</span>}
                            </div>
                        </div>

                        <div className="flex justify-between items-center pt-6 border-t border-gray-100 mt-6">
                            <button
                                type="button"
                                disabled
                                className="px-5 py-2.5 bg-gray-100 text-gray-400 font-medium rounded-xl cursor-not-allowed flex items-center gap-2"
                            >
                                <i className="fas fa-arrow-left text-xs"></i> Back
                            </button>
                            <button
                                type="button"
                                onClick={() => handleSaveAndNext("experience")}
                                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition shadow-sm hover:shadow-md flex items-center gap-2"
                            >
                                Save & Next <i className="fas fa-arrow-right text-xs"></i>
                            </button>
                        </div>
                    </div>
                );

            case "experience":
                return (
                    <div className="space-y-5">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2"><i className="fas fa-briefcase text-indigo-500"></i> Work Experience</h2>
                            <button onClick={addExperience} className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-sm font-medium px-3 py-1.5 rounded-lg transition flex items-center gap-1"><i className="fas fa-plus-circle"></i> Add Role</button>
                        </div>
                        {experiences.length === 0 && (
                            <div className="text-center py-8 bg-gray-50 rounded-2xl text-gray-400">No experience added. Click "Add Role" to start.</div>
                        )}
                        {experiences.map((exp) => (
                            <div key={exp.id} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm card-shadow transition-all hover:shadow-md">
                                <div className="flex justify-end mb-2">
                                    <button onClick={() => deleteExperience(exp.id)} className="text-red-400 hover:text-red-600 text-sm bg-red-50 px-3 py-1 rounded-full transition"><i className="far fa-trash-alt mr-1"></i> Remove</button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Job Title</label>
                                        <input type="text" value={exp.jobTitle} onChange={(e) => updateExperience(exp.id, "jobTitle", e.target.value)} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 focus:bg-white" placeholder="e.g. Senior UX Designer" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Company</label>
                                        <input type="text" value={exp.company} onChange={(e) => updateExperience(exp.id, "company", e.target.value)} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg bg-gray-50" placeholder="Company name" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Start Date</label>
                                        <input type="text" value={exp.startDate} onChange={(e) => updateExperience(exp.id, "startDate", e.target.value)} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg bg-gray-50" placeholder="e.g. Jan 2020" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">End Date</label>
                                        <input type="text" value={exp.endDate} onChange={(e) => updateExperience(exp.id, "endDate", e.target.value)} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg bg-gray-50" placeholder="Present or date" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Description</label>
                                        <textarea rows={2} value={exp.description} onChange={(e) => updateExperience(exp.id, "description", e.target.value)} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg bg-gray-50" placeholder="Key achievements, responsibilities..."></textarea>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <div className="flex justify-between items-center pt-6 border-t border-gray-100 mt-6">
                            <button
                                type="button"
                                onClick={() => handleBack("personal")}
                                className="px-5 py-2.5 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium rounded-xl transition shadow-sm flex items-center gap-2"
                            >
                                <i className="fas fa-arrow-left text-xs"></i> Back
                            </button>
                            <button
                                type="button"
                                onClick={() => handleSaveAndNext("education")}
                                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition shadow-sm hover:shadow-md flex items-center gap-2"
                            >
                                Save & Next <i className="fas fa-arrow-right text-xs"></i>
                            </button>
                        </div>
                    </div>
                );

            case "education":
                return (
                    <div className="space-y-5">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2"><i className="fas fa-graduation-cap text-indigo-500"></i> Education</h2>
                            <button onClick={addEducation} className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-sm font-medium px-3 py-1.5 rounded-lg transition flex items-center gap-1"><i className="fas fa-plus-circle"></i> Add Education</button>
                        </div>
                        {educations.length === 0 && (
                            <div className="text-center py-8 bg-gray-50 rounded-2xl text-gray-400">No education records yet. Add your academic background.</div>
                        )}
                        {educations.map((edu) => (
                            <div key={edu.id} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition">
                                <div className="flex justify-end mb-2">
                                    <button onClick={() => deleteEducation(edu.id)} className="text-red-400 hover:text-red-600 text-sm bg-red-50 px-3 py-1 rounded-full transition"><i className="far fa-trash-alt mr-1"></i> Remove</button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Degree / Diploma</label>
                                        <input type="text" value={edu.degree} onChange={(e) => updateEducation(edu.id, "degree", e.target.value)} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg bg-gray-50" placeholder="B.Sc. Computer Science" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Institution</label>
                                        <input type="text" value={edu.institution} onChange={(e) => updateEducation(edu.id, "institution", e.target.value)} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg bg-gray-50" placeholder="University name" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Start Year</label>
                                        <input type="text" value={edu.startYear} onChange={(e) => updateEducation(edu.id, "startYear", e.target.value)} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg bg-gray-50" placeholder="2015" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">End Year</label>
                                        <input type="text" value={edu.endYear} onChange={(e) => updateEducation(edu.id, "endYear", e.target.value)} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg bg-gray-50" placeholder="2019" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Additional Details</label>
                                        <textarea rows={1} value={edu.description} onChange={(e) => updateEducation(edu.id, "description", e.target.value)} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg bg-gray-50" placeholder="Honors, relevant coursework..."></textarea>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <div className="flex justify-between items-center pt-6 border-t border-gray-100 mt-6">
                            <button
                                type="button"
                                onClick={() => handleBack("experience")}
                                className="px-5 py-2.5 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium rounded-xl transition shadow-sm flex items-center gap-2"
                            >
                                <i className="fas fa-arrow-left text-xs"></i> Back
                            </button>
                            <button
                                type="button"
                                onClick={() => handleSaveAndNext("skills")}
                                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition shadow-sm hover:shadow-md flex items-center gap-2"
                            >
                                Save & Next <i className="fas fa-arrow-right text-xs"></i>
                            </button>
                        </div>
                    </div>
                );

            case "skills":
                return (
                    <div className="space-y-6">
                        <div className="border-b border-gray-100 pb-2">
                            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2"><i className="fas fa-code-branch text-indigo-500"></i> Skills & Expertise</h2>
                            <p className="text-xs text-gray-400 mt-1">List your core competencies, technical skills, and soft skills (comma separated).</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Skills (separate each skill with a comma)</label>
                            <textarea rows={5} value={skills} onChange={handleSkillsChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-indigo-300 transition" placeholder="e.g., React, Leadership, Project Management, Figma, User Research"></textarea>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {skills.split(',').map((skill, idx) => skill.trim() && (
                                    <span key={idx} className="bg-indigo-50 text-indigo-700 text-xs px-3 py-1.5 rounded-full font-medium"><i className="fas fa-tag mr-1 text-indigo-400"></i>{skill.trim()}</span>
                                ))}
                            </div>
                            <p className="text-xs text-gray-400 mt-3"><i className="far fa-lightbulb"></i> Tip: Add both hard and soft skills to make your resume stand out.</p>
                        </div>

                        <div className="flex justify-between items-center pt-6 border-t border-gray-100 mt-6">
                            <button
                                type="button"
                                onClick={() => handleBack("education")}
                                className="px-5 py-2.5 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium rounded-xl transition shadow-sm flex items-center gap-2"
                            >
                                <i className="fas fa-arrow-left text-xs"></i> Back
                            </button>
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={handleSubmit}
                                    className="px-5 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-xl transition shadow-sm flex items-center gap-2"
                                >
                                    <i className="fas fa-check text-xs"></i> Submit
                                </button>
                                <button
                                    type="button"
                                    onClick={handlePreview}
                                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition shadow-sm hover:shadow-md flex items-center gap-2"
                                >
                                    <i className="fas fa-eye text-xs"></i> Preview
                                </button>
                            </div>
                        </div>
                    </div>
                );

            default: return null;
        }
    };

    // Sidebar tabs list
    const tabs = [
        { id: "personal", label: "Personal Info", icon: "fas fa-user" },
        { id: "experience", label: "Experience", icon: "fas fa-briefcase" },
        { id: "education", label: "Education", icon: "fas fa-graduation-cap" },
        { id: "skills", label: "Skills", icon: "fas fa-star" }
    ];

    if (view === "preview") {
        return (
            <PreviewPage
                personalInfo={personalInfo}
                experiences={experiences}
                educations={educations}
                skills={skills}
                onBack={() => setView("edit")}
            />
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] to-[#f1f5f9] py-6 px-4 md:px-8">
            {/* Notification Toast */}
            {notification && (
                <div className="fixed bottom-5 right-5 z-50 animate-bounce bg-white border border-gray-150 shadow-2xl p-4 rounded-2xl flex items-center gap-3 max-w-sm">
                    <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center text-green-500 shadow-inner">
                        <i className="fas fa-check-circle"></i>
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">System Info</p>
                        <p className="text-sm font-semibold text-gray-800">{notification.message}</p>
                    </div>
                </div>
            )}

            <div className="max-w-[1400px] mx-auto flex flex-col lg:flex-row gap-6">
                {/* LEFT SIDEBAR with TABS + Upgrade/Support as in design */}
                <aside className="lg:w-80 w-full bg-white/90 backdrop-blur-sm rounded-2xl card-shadow overflow-hidden flex flex-col h-fit lg:sticky lg:top-6 border border-gray-100">
                    <div className="p-6 pb-2 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center shadow-md"><i className="fas fa-file-alt text-white text-sm"></i></div>
                            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-700 to-indigo-500 bg-clip-text text-transparent">ResumeElite</h1>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">Build your professional story</p>
                    </div>

                    {/* TABS NAVIGATION (Left side working tabs) */}
                    <nav className="flex-1 pt-4 px-3 space-y-1">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 group ${activeTab === tab.id
                                        ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm border-l-4 border-indigo-500'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                                    }`}
                            >
                                <i className={`${tab.icon} w-5 text-lg ${activeTab === tab.id ? 'text-indigo-500' : 'text-gray-400 group-hover:text-indigo-400'}`}></i>
                                <span className="text-sm font-medium">{tab.label}</span>
                                {activeTab === tab.id && <i className="fas fa-chevron-right ml-auto text-indigo-400 text-xs"></i>}
                            </button>
                        ))}
                    </nav>

                    {/* Bottom Menu: Upgrade to Pro, Settings, Support (exactly as in attached image) */}
                    <div className="mt-6 pt-4 border-t border-gray-100 px-3 pb-5 space-y-1">
                        <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-amber-700 hover:bg-amber-50 transition group">
                            <i className="fas fa-crown text-amber-500 w-5"></i>
                            <span className="text-sm font-medium">Upgrade to Pro</span>
                            <span className="ml-auto text-[10px] font-semibold bg-amber-100 text-amber-600 px-1.5 py-0.5 rounded-full">BEST</span>
                        </button>
                        <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 transition">
                            <i className="fas fa-sliders-h text-gray-400 w-5"></i>
                            <span className="text-sm">Settings</span>
                        </button>
                        <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 transition">
                            <i className="fas fa-headset text-gray-400 w-5"></i>
                            <span className="text-sm">Support</span>
                        </button>
                    </div>
                </aside>

                {/* MAIN CONTENT AREA - dynamic based on active tab */}
                <main className="flex-1 bg-white rounded-2xl card-shadow p-6 md:p-8 transition-all custom-scroll overflow-y-auto">
                    <div className="tab-transition animate-fade-in">
                        {renderTabContent()}

                        {/* Small help footer: preview consistency */}
                        <div className="mt-10 pt-6 border-t border-dashed border-gray-200 text-center text-xs text-gray-400 flex justify-between items-center">
                            <span><i className="far fa-save mr-1"></i> All changes auto-saved locally</span>
                            <span className="flex gap-3">
                                <i className="far fa-check-circle text-green-500"></i> Real-time builder
                            </span>
                        </div>
                    </div>
                </main>
            </div>

            {/* Small floating hint for extra style matching the screenshot feel */}
            <div className="text-center text-xs text-gray-400 mt-8">
                <i className="fas fa-magic text-indigo-300 mr-1"></i> ResumeElite — perfect your career story
            </div>
        </div>
    );
};

export default ResumePage;