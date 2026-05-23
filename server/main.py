import os
import json
import sys
import asyncio
from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from dotenv import load_dotenv
from config import async_client, MODEL_NAME, MODEL_LIST
from playwright.async_api import async_playwright

if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())

# Load environmental variables
load_dotenv()

# Setup FastAPI App
app = FastAPI(
    title="ResumeElite AI Backend",
    description="Microservice for AI-powered resume enhancement using Gemini models",
    version="1.0.0"
)

# Enable CORS for frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production as needed
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class HTMLPayload(BaseModel):
    html: str
# Pydantic Schemas for validation
class PersonalInfoModel(BaseModel):
    fullName: str
    professionalTitle: str
    email: str
    phone: str
    profileSummary: str

class ExperienceModel(BaseModel):
    id: int
    jobTitle: str
    company: str
    startDate: str
    endDate: str
    description: str

class EducationModel(BaseModel):
    id: int
    degree: str
    institution: str
    startYear: str
    endYear: str
    description: str

class ResumeDataModel(BaseModel):
    personalInfo: PersonalInfoModel
    experiences: List[ExperienceModel]
    educations: List[EducationModel]
    skills: str

# Configure OpenCode
api_key = os.environ.get("OPENCODE_API_KEY")
if not api_key:
    print("WARNING: OPENCODE_API_KEY is not defined in the environment or a .env file.")
else:
    print("Using OpenCode API for resume enhancement.")

@app.get("/")
def read_root():
    return {"status": "online", "model_configured": api_key is not None}

@app.post("/api/generate-resume-pdf")
def generate_resume_pdf(payload: HTMLPayload):
    html_content = payload.html

    async def _generate_pdf():
        async with async_playwright() as p:
            browser = await p.chromium.launch()
            page = await browser.new_page()

            # Directly set the HTML – no file needed
            await page.set_content(html_content, wait_until="networkidle")

            # Optional: emulate print media if you have @media print rules
            await page.emulate_media(media="print")

            # Generate PDF
            pdf_bytes = await page.pdf(
                format="A4",
                margin={"top": "0", "right": "0", "bottom": "0", "left": "0"},
                print_background=True,   # keep colours, shadows, etc.
                prefer_css_page_size=True,  # respect @page size from your CSS
            )

            await browser.close()
            return pdf_bytes

    pdf_bytes = asyncio.run(_generate_pdf())

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=resume.pdf"},
    )

@app.post("/api/generate", response_model=ResumeDataModel)
async def generate_enhanced_resume(data: ResumeDataModel):
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="OpenCode API key is not configured on the server. Please set OPENCODE_API_KEY in the environment or a .env file."
        )
    
    # Construct the instruction and inputs
    system_instruction = (
        "You are an expert executive resume writer and career coach. Your task is to rewrite and enhance "
        "the provided raw resume data to make it extremely professional, high-impact, and compelling. "
        "Follow these rules for enhancement:\n"
        "1. Personal Info: Keep the fullName, email, and phone unchanged. Rewrite the professionalTitle and "
        "profileSummary to be highly compelling, using strong action verbs, modern keywords, and under 500 characters.\n"
        "2. Experience: Enhance the jobTitle if needed. Substantially rewrite the description of each experience "
        "to be achievement-oriented, incorporating business metrics, strong verbs (e.g., spearheaded, accelerated, "
        "optimized, engineered), and outcomes rather than generic tasks.\n"
        "3. Education: Polish description details to look professional.\n"
        "4. Skills: Refine the skills listed. Standardize naming, remove redundancies, and expand slightly with "
        "industry-standard terms matching their experience. Keep it as a comma-separated string.\n"
        "5. Critical: Maintain EXACTLY the same structure, array counts, and numeric IDs (do not change or delete ids). "
        "Return ONLY a valid, single JSON object adhering to the schema below. Do not wrap in markdown tags or add conversation."
    )

    prompt = (
        f"Here is the raw resume data:\n\n{data.model_dump_json(indent=2)}\n\n"
        "Rewrite the above data as structured JSON. "
        "Ensure all fields match the original keys exactly, including: "
        "'personalInfo' (fullName, professionalTitle, email, phone, profileSummary), "
        "'experiences' (id, jobTitle, company, startDate, endDate, description), "
        "'educations' (id, degree, institution, startYear, endYear, description), and "
        "'skills' (comma-separated string)."
    )

    try:
        response = await async_client.chat.completions.create(
            model=MODEL_NAME,
            messages=[
                {
                    "role": "system",
                    "content": system_instruction
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )
        enhanced_json = json.loads(response.choices[0].message.content)
        # print(f"enhanced_json : {enhanced_json}")  
        # Validate that essential keys exist in output, if not use fallback or input details
        if "personalInfo" not in enhanced_json:
            enhanced_json["personalInfo"] = data.personalInfo.model_dump()
        if "experiences" not in enhanced_json:
            enhanced_json["experiences"] = [exp.model_dump() for exp in data.experiences]
        if "educations" not in enhanced_json:
            enhanced_json["educations"] = [edu.model_dump() for edu in data.educations]
        if "skills" not in enhanced_json:
            enhanced_json["skills"] = data.skills
        # print(f"final enhanced_json : {enhanced_json}") 
        return enhanced_json

    except json.JSONDecodeError as jde:
        print(f"JSON decode error: {jde}. Raw text was: {response.text}")
        raise HTTPException(
            status_code=502,
            detail="The AI model did not return a valid JSON structure. Please retry."
        )
    except Exception as e:
        print(f"Error calling LLM API: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Error enhancing resume: {str(e)}"
        )
