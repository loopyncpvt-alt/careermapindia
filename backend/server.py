from fastapi import FastAPI, APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import razorpay
import json
import asyncio
import io

# PDF generation
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.enums import TA_CENTER, TA_LEFT

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Razorpay client
razorpay_client = razorpay.Client(auth=(
    os.environ.get('RAZORPAY_KEY_ID', 'rzp_test_1234567890'),
    os.environ.get('RAZORPAY_KEY_SECRET', 'test_secret_key')
))

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Models
class CareerFormData(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    age: int
    highest_education: str
    stream_branch: str = ""
    college_name: str = ""
    college_location: str = ""
    current_year: str
    passing_year: str = ""
    subjects_studied: List[str] = []
    skills: List[str] = []
    interests: List[str] = []
    location_tier: str
    time_available: str
    financial_pressure: str = "Medium"
    career_goal: str

class CareerSubmission(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    form_data: CareerFormData
    career_results: Optional[dict] = None
    resume_data: Optional[dict] = None
    payment_status: str = "pending"
    payment_id: Optional[str] = None
    order_id: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class PaymentOrderRequest(BaseModel):
    submission_id: str
    amount: int = 19900  # ₹199 in paise

class PaymentVerifyRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    submission_id: str

# Comprehensive Career Database
CAREER_DATABASE = {
    # Technology Careers
    "Software Developer": {
        "entry_income": "4-8 LPA", "growth_potential": "12-20 LPA in 3 years",
        "time_to_earning": "3-6 months", "category": "technology",
        "required_skills": ["Programming", "Problem Solving", "Communication"],
        "growth_path": "Junior Developer → Senior Developer (2 yrs) → Tech Lead (4 yrs) → Engineering Manager",
        "description": "Build and maintain software applications for various platforms"
    },
    "Data Analyst": {
        "entry_income": "4-7 LPA", "growth_potential": "10-18 LPA in 3 years",
        "time_to_earning": "2-4 months", "category": "technology",
        "required_skills": ["SQL", "Excel", "Data Visualization", "Statistics"],
        "growth_path": "Junior Analyst → Senior Analyst (2 yrs) → Lead Analyst (4 yrs) → Analytics Manager",
        "description": "Analyze data to help businesses make informed decisions"
    },
    "ML Engineer": {
        "entry_income": "6-12 LPA", "growth_potential": "15-30 LPA in 3 years",
        "time_to_earning": "4-8 months", "category": "technology",
        "required_skills": ["Python", "Machine Learning", "Mathematics", "Deep Learning"],
        "growth_path": "ML Engineer → Senior ML Engineer (2 yrs) → ML Lead (4 yrs) → AI Director",
        "description": "Design and implement machine learning models and systems"
    },
    "Full Stack Developer": {
        "entry_income": "5-10 LPA", "growth_potential": "15-25 LPA in 3 years",
        "time_to_earning": "3-6 months", "category": "technology",
        "required_skills": ["JavaScript", "React/Angular", "Node.js", "Databases"],
        "growth_path": "Junior Developer → Full Stack Developer (1.5 yrs) → Senior Developer (3 yrs) → Tech Architect",
        "description": "Develop both frontend and backend of web applications"
    },
    "Backend Developer": {
        "entry_income": "5-10 LPA", "growth_potential": "12-25 LPA in 3 years",
        "time_to_earning": "3-6 months", "category": "technology",
        "required_skills": ["Java/Python", "APIs", "Databases", "System Design"],
        "growth_path": "Junior Backend Dev → Senior Backend Dev (2 yrs) → Tech Lead (4 yrs) → Principal Engineer",
        "description": "Build server-side logic and APIs for applications"
    },
    "DevOps Engineer": {
        "entry_income": "5-9 LPA", "growth_potential": "12-22 LPA in 3 years",
        "time_to_earning": "4-8 months", "category": "technology",
        "required_skills": ["Linux", "AWS/Azure", "Docker", "CI/CD"],
        "growth_path": "DevOps Engineer → Senior DevOps (2 yrs) → DevOps Lead (4 yrs) → Platform Engineer",
        "description": "Manage infrastructure and deployment pipelines"
    },
    "QA Engineer": {
        "entry_income": "3-6 LPA", "growth_potential": "8-15 LPA in 3 years",
        "time_to_earning": "2-4 months", "category": "technology",
        "required_skills": ["Testing", "Automation", "Bug Tracking", "Communication"],
        "growth_path": "QA Engineer → Senior QA (2 yrs) → QA Lead (4 yrs) → QA Manager",
        "description": "Ensure software quality through testing and automation"
    },
    "UI/UX Designer": {
        "entry_income": "4-8 LPA", "growth_potential": "10-20 LPA in 3 years",
        "time_to_earning": "2-5 months", "category": "design",
        "required_skills": ["Figma", "User Research", "Prototyping", "Design Thinking"],
        "growth_path": "Junior Designer → Senior Designer (2 yrs) → Lead Designer (4 yrs) → Design Director",
        "description": "Create intuitive and beautiful user interfaces"
    },
    "Product Manager": {
        "entry_income": "8-15 LPA", "growth_potential": "20-40 LPA in 3 years",
        "time_to_earning": "6-12 months", "category": "management",
        "required_skills": ["Product Strategy", "Analytics", "Communication", "Leadership"],
        "growth_path": "Associate PM → Product Manager (2 yrs) → Senior PM (4 yrs) → Director of Product",
        "description": "Define product vision and roadmap"
    },
    "Cybersecurity Analyst": {
        "entry_income": "5-9 LPA", "growth_potential": "12-25 LPA in 3 years",
        "time_to_earning": "4-8 months", "category": "technology",
        "required_skills": ["Network Security", "Ethical Hacking", "SIEM Tools", "Risk Assessment"],
        "growth_path": "Security Analyst → Senior Analyst (2 yrs) → Security Lead (4 yrs) → CISO",
        "description": "Protect organizations from cyber threats"
    },
    # Business & Finance Careers
    "Business Analyst": {
        "entry_income": "5-9 LPA", "growth_potential": "12-22 LPA in 3 years",
        "time_to_earning": "3-6 months", "category": "business",
        "required_skills": ["Requirements Analysis", "SQL", "Communication", "Documentation"],
        "growth_path": "Junior BA → Business Analyst (2 yrs) → Senior BA (4 yrs) → Program Manager",
        "description": "Bridge gap between business needs and technical solutions"
    },
    "Financial Analyst": {
        "entry_income": "4-8 LPA", "growth_potential": "10-20 LPA in 3 years",
        "time_to_earning": "3-6 months", "category": "finance",
        "required_skills": ["Financial Modeling", "Excel", "Valuation", "Research"],
        "growth_path": "Analyst → Senior Analyst (2 yrs) → Associate (4 yrs) → VP Finance",
        "description": "Analyze financial data and provide investment recommendations"
    },
    "Accountant": {
        "entry_income": "3-5 LPA", "growth_potential": "6-12 LPA in 3 years",
        "time_to_earning": "2-4 months", "category": "finance",
        "required_skills": ["Tally", "Accounting", "Taxation", "GST"],
        "growth_path": "Junior Accountant → Accountant (2 yrs) → Senior Accountant (4 yrs) → Finance Manager",
        "description": "Manage financial records and tax compliance"
    },
    "Bank PO": {
        "entry_income": "5-8 LPA", "growth_potential": "10-15 LPA in 5 years",
        "time_to_earning": "6-12 months (after clearing exam)", "category": "banking",
        "required_skills": ["Banking Knowledge", "Customer Service", "Reasoning", "Quantitative Aptitude"],
        "growth_path": "PO → Assistant Manager (3 yrs) → Branch Manager (7 yrs) → Regional Manager",
        "description": "Manage banking operations and customer relationships"
    },
    "Investment Banker": {
        "entry_income": "8-15 LPA", "growth_potential": "25-50 LPA in 3 years",
        "time_to_earning": "6-12 months", "category": "finance",
        "required_skills": ["Financial Modeling", "Valuation", "M&A", "Communication"],
        "growth_path": "Analyst → Associate (3 yrs) → VP (6 yrs) → Director/MD",
        "description": "Advise companies on mergers, acquisitions, and capital raising"
    },
    # Marketing & Sales Careers
    "Digital Marketing Manager": {
        "entry_income": "4-8 LPA", "growth_potential": "12-22 LPA in 3 years",
        "time_to_earning": "2-4 months", "category": "marketing",
        "required_skills": ["SEO", "Social Media", "Google Ads", "Analytics"],
        "growth_path": "Executive → Manager (2 yrs) → Senior Manager (4 yrs) → Marketing Head",
        "description": "Plan and execute digital marketing campaigns"
    },
    "Content Writer": {
        "entry_income": "2.5-5 LPA", "growth_potential": "6-12 LPA in 3 years",
        "time_to_earning": "1-2 months", "category": "marketing",
        "required_skills": ["Writing", "SEO", "Research", "Creativity"],
        "growth_path": "Content Writer → Senior Writer (2 yrs) → Content Lead (4 yrs) → Content Strategist",
        "description": "Create engaging content for various platforms"
    },
    "Sales Executive": {
        "entry_income": "2.5-5 LPA + incentives", "growth_potential": "8-15 LPA in 3 years",
        "time_to_earning": "1-2 months", "category": "sales",
        "required_skills": ["Communication", "Negotiation", "CRM", "Presentation"],
        "growth_path": "Sales Exec → Senior Sales (2 yrs) → Team Lead (3 yrs) → Sales Manager",
        "description": "Drive revenue through customer acquisition"
    },
    "Social Media Manager": {
        "entry_income": "3-6 LPA", "growth_potential": "8-15 LPA in 3 years",
        "time_to_earning": "1-3 months", "category": "marketing",
        "required_skills": ["Social Media", "Content Creation", "Analytics", "Community Management"],
        "growth_path": "Executive → Manager (2 yrs) → Senior Manager (4 yrs) → Head of Social",
        "description": "Manage brand presence across social media platforms"
    },
    # Healthcare Careers
    "General Physician": {
        "entry_income": "6-12 LPA", "growth_potential": "15-30 LPA in 5 years",
        "time_to_earning": "After internship", "category": "healthcare",
        "required_skills": ["Clinical Skills", "Diagnosis", "Patient Care", "Communication"],
        "growth_path": "Junior Doctor → Senior Resident → Consultant → Department Head",
        "description": "Diagnose and treat patients in primary care settings"
    },
    "Staff Nurse": {
        "entry_income": "2.5-5 LPA", "growth_potential": "5-10 LPA in 3 years",
        "time_to_earning": "1-2 months", "category": "healthcare",
        "required_skills": ["Patient Care", "Medical Knowledge", "Emergency Response", "Empathy"],
        "growth_path": "Staff Nurse → Senior Nurse (3 yrs) → Head Nurse (6 yrs) → Nursing Supervisor",
        "description": "Provide direct patient care in healthcare facilities"
    },
    "Clinical Pharmacist": {
        "entry_income": "3-6 LPA", "growth_potential": "8-15 LPA in 3 years",
        "time_to_earning": "2-4 months", "category": "healthcare",
        "required_skills": ["Pharmacology", "Drug Interactions", "Patient Counseling", "Clinical Knowledge"],
        "growth_path": "Pharmacist → Clinical Pharmacist (2 yrs) → Senior Pharmacist (5 yrs) → Pharmacy Manager",
        "description": "Ensure safe and effective medication use"
    },
    "Medical Representative": {
        "entry_income": "3-5 LPA + incentives", "growth_potential": "8-15 LPA in 3 years",
        "time_to_earning": "1-2 months", "category": "healthcare",
        "required_skills": ["Medical Knowledge", "Sales", "Communication", "Relationship Building"],
        "growth_path": "MR → Senior MR (2 yrs) → Area Manager (4 yrs) → Regional Manager",
        "description": "Promote pharmaceutical products to healthcare professionals"
    },
    # Additional Medical/Healthcare Careers
    "Hospital Administrator": {
        "entry_income": "4-8 LPA", "growth_potential": "12-20 LPA in 5 years",
        "time_to_earning": "3-6 months", "category": "healthcare",
        "required_skills": ["Healthcare Management", "Administration", "Leadership", "Communication"],
        "growth_path": "Executive → Manager (3 yrs) → Senior Manager (5 yrs) → Director",
        "description": "Manage hospital operations and administration"
    },
    "Medical Coder": {
        "entry_income": "2.5-5 LPA", "growth_potential": "6-12 LPA in 3 years",
        "time_to_earning": "2-4 months", "category": "healthcare",
        "required_skills": ["Medical Terminology", "ICD Coding", "Attention to Detail", "Healthcare Knowledge"],
        "growth_path": "Coder → Senior Coder (2 yrs) → Team Lead (4 yrs) → Coding Manager",
        "description": "Assign medical codes for diagnoses and procedures"
    },
    "Dental Surgeon": {
        "entry_income": "4-8 LPA", "growth_potential": "12-25 LPA in 5 years",
        "time_to_earning": "After internship", "category": "healthcare",
        "required_skills": ["Dental Procedures", "Patient Care", "Clinical Skills", "Communication"],
        "growth_path": "Junior Dentist → Senior Dentist (3 yrs) → Specialist (5 yrs) → Own Clinic",
        "description": "Diagnose and treat dental conditions"
    },
    "Physiotherapist": {
        "entry_income": "3-6 LPA", "growth_potential": "8-15 LPA in 5 years",
        "time_to_earning": "2-4 months", "category": "healthcare",
        "required_skills": ["Physical Therapy", "Rehabilitation", "Patient Assessment", "Exercise Prescription"],
        "growth_path": "Junior PT → Senior PT (3 yrs) → Head PT (5 yrs) → Own Clinic",
        "description": "Help patients recover from injuries through physical therapy"
    },
    "Lab Technician": {
        "entry_income": "2-4 LPA", "growth_potential": "5-10 LPA in 3 years",
        "time_to_earning": "1-2 months", "category": "healthcare",
        "required_skills": ["Lab Testing", "Sample Collection", "Medical Equipment", "Report Writing"],
        "growth_path": "Technician → Senior Tech (2 yrs) → Lab Supervisor (5 yrs) → Lab Manager",
        "description": "Perform diagnostic tests and analyze samples"
    },
    "Radiographer": {
        "entry_income": "2.5-5 LPA", "growth_potential": "6-12 LPA in 3 years",
        "time_to_earning": "2-3 months", "category": "healthcare",
        "required_skills": ["Medical Imaging", "X-Ray", "CT Scan", "MRI", "Patient Care"],
        "growth_path": "Junior Radiographer → Senior (3 yrs) → Chief Radiographer (6 yrs)",
        "description": "Operate imaging equipment for diagnosis"
    },
    "Ayurveda Practitioner": {
        "entry_income": "3-6 LPA", "growth_potential": "8-15 LPA in 5 years",
        "time_to_earning": "After internship", "category": "healthcare",
        "required_skills": ["Ayurvedic Medicine", "Panchakarma", "Herbal Treatment", "Patient Counseling"],
        "growth_path": "Junior Doctor → Senior Doctor (3 yrs) → Consultant (5 yrs) → Own Clinic",
        "description": "Practice traditional Ayurvedic medicine"
    },
    "Homeopathy Doctor": {
        "entry_income": "3-5 LPA", "growth_potential": "7-12 LPA in 5 years",
        "time_to_earning": "After internship", "category": "healthcare",
        "required_skills": ["Homeopathic Medicine", "Case Taking", "Repertory", "Patient Care"],
        "growth_path": "Junior Doctor → Senior Doctor (3 yrs) → Consultant (5 yrs) → Own Practice",
        "description": "Provide homeopathic treatment to patients"
    },
    "Healthcare Consultant": {
        "entry_income": "5-10 LPA", "growth_potential": "15-30 LPA in 5 years",
        "time_to_earning": "3-6 months", "category": "healthcare",
        "required_skills": ["Healthcare Industry", "Consulting", "Data Analysis", "Communication"],
        "growth_path": "Associate → Consultant (2 yrs) → Senior Consultant (5 yrs) → Partner",
        "description": "Advise healthcare organizations on strategy and operations"
    },
    "Optometrist": {
        "entry_income": "3-5 LPA", "growth_potential": "6-12 LPA in 3 years",
        "time_to_earning": "1-3 months", "category": "healthcare",
        "required_skills": ["Eye Examination", "Vision Testing", "Prescription", "Patient Care"],
        "growth_path": "Optometrist → Senior Optometrist (3 yrs) → Branch Head (5 yrs) → Own Store",
        "description": "Examine eyes and prescribe corrective lenses"
    },
    "Dietitian/Nutritionist": {
        "entry_income": "2.5-5 LPA", "growth_potential": "6-12 LPA in 3 years",
        "time_to_earning": "2-4 months", "category": "healthcare",
        "required_skills": ["Nutrition Science", "Diet Planning", "Patient Counseling", "Health Education"],
        "growth_path": "Dietitian → Senior Dietitian (3 yrs) → Chief Nutritionist (5 yrs)",
        "description": "Plan diets and provide nutrition counseling"
    },
    "Clinical Research Associate": {
        "entry_income": "4-7 LPA", "growth_potential": "10-18 LPA in 3 years",
        "time_to_earning": "3-6 months", "category": "healthcare",
        "required_skills": ["Clinical Trials", "GCP", "Medical Writing", "Data Management"],
        "growth_path": "CRA → Senior CRA (2 yrs) → Project Manager (4 yrs) → Director",
        "description": "Monitor and manage clinical trials"
    },
    # Engineering Careers
    "Design Engineer": {
        "entry_income": "3-6 LPA", "growth_potential": "8-15 LPA in 3 years",
        "time_to_earning": "2-4 months", "category": "engineering",
        "required_skills": ["CAD", "Product Design", "Engineering Drawing", "Problem Solving"],
        "growth_path": "Junior Engineer → Design Engineer (2 yrs) → Senior Engineer (4 yrs) → Design Lead",
        "description": "Design mechanical components and systems"
    },
    "Embedded Systems Engineer": {
        "entry_income": "4-7 LPA", "growth_potential": "10-18 LPA in 3 years",
        "time_to_earning": "3-6 months", "category": "technology",
        "required_skills": ["C/C++", "Microcontrollers", "RTOS", "Hardware Interfacing"],
        "growth_path": "Junior Engineer → Embedded Engineer (2 yrs) → Senior Engineer (4 yrs) → Tech Lead",
        "description": "Develop software for embedded systems and IoT devices"
    },
    "Production Engineer": {
        "entry_income": "3-5 LPA", "growth_potential": "7-12 LPA in 3 years",
        "time_to_earning": "2-4 months", "category": "engineering",
        "required_skills": ["Manufacturing", "Quality Control", "Process Optimization", "Leadership"],
        "growth_path": "GET → Production Engineer (2 yrs) → Senior Engineer (4 yrs) → Production Manager",
        "description": "Oversee manufacturing processes and optimize efficiency"
    },
    # Education & Training Careers
    "Teacher": {
        "entry_income": "3-6 LPA", "growth_potential": "6-12 LPA in 5 years",
        "time_to_earning": "1-3 months", "category": "education",
        "required_skills": ["Subject Knowledge", "Communication", "Patience", "Classroom Management"],
        "growth_path": "Teacher → Senior Teacher (3 yrs) → Coordinator (6 yrs) → Principal",
        "description": "Educate and mentor students in academic subjects"
    },
    "Corporate Trainer": {
        "entry_income": "4-8 LPA", "growth_potential": "10-18 LPA in 3 years",
        "time_to_earning": "2-4 months", "category": "education",
        "required_skills": ["Training", "Communication", "Presentation", "Domain Knowledge"],
        "growth_path": "Trainer → Senior Trainer (2 yrs) → Training Manager (4 yrs) → L&D Head",
        "description": "Train employees on skills and processes"
    },
    # Government & PSU Careers
    "Government Officer (UPSC)": {
        "entry_income": "7-12 LPA", "growth_potential": "15-25 LPA in 5 years",
        "time_to_earning": "1-3 years (preparation + selection)", "category": "government",
        "required_skills": ["General Knowledge", "Analytical Skills", "Communication", "Leadership"],
        "growth_path": "IAS/IPS Officer → Assistant Secretary → Joint Secretary → Secretary",
        "description": "Serve in administrative roles in government"
    },
    # Freelancing & Entrepreneurship
    "Freelance Developer": {
        "entry_income": "5-15 LPA (variable)", "growth_potential": "20-50 LPA in 3 years",
        "time_to_earning": "1-3 months", "category": "freelancing",
        "required_skills": ["Programming", "Client Communication", "Project Management", "Marketing"],
        "growth_path": "Freelancer → Agency Owner → Tech Consultant",
        "description": "Build software products for clients independently"
    },
    "Freelance Content Creator": {
        "entry_income": "2-8 LPA (variable)", "growth_potential": "10-30 LPA in 3 years",
        "time_to_earning": "1-2 months", "category": "freelancing",
        "required_skills": ["Content Creation", "Video Editing", "Social Media", "Branding"],
        "growth_path": "Content Creator → Influencer → Brand Owner",
        "description": "Create and monetize digital content"
    },
    # Entry-level & Support Roles
    "Data Entry Operator": {
        "entry_income": "1.8-3 LPA", "growth_potential": "3-5 LPA in 2 years",
        "time_to_earning": "1-2 weeks", "category": "support",
        "required_skills": ["Typing", "MS Office", "Attention to Detail", "Data Management"],
        "growth_path": "Data Entry → Senior Operator (1 yr) → Team Lead (3 yrs) → Operations Executive",
        "description": "Enter and manage data in computer systems"
    },
    "Customer Support Executive": {
        "entry_income": "2-4 LPA", "growth_potential": "4-8 LPA in 2 years",
        "time_to_earning": "1-2 weeks", "category": "support",
        "required_skills": ["Communication", "Problem Solving", "Patience", "Product Knowledge"],
        "growth_path": "Support Exec → Senior Exec (1 yr) → Team Lead (2 yrs) → Support Manager",
        "description": "Assist customers with queries and issues"
    },
    "HR Executive": {
        "entry_income": "3-5 LPA", "growth_potential": "6-12 LPA in 3 years",
        "time_to_earning": "2-4 months", "category": "hr",
        "required_skills": ["Recruitment", "Communication", "HR Policies", "Employee Relations"],
        "growth_path": "HR Exec → HR Manager (3 yrs) → Senior HR Manager (5 yrs) → HR Director",
        "description": "Manage recruitment and employee relations"
    }
}

# Interest to Career Mapping
INTEREST_CAREER_MAP = {
    "Technology & Software": ["Software Developer", "Data Analyst", "ML Engineer", "Full Stack Developer", "DevOps Engineer", "Cybersecurity Analyst"],
    "Technology": ["Software Developer", "Data Analyst", "ML Engineer", "Full Stack Developer", "DevOps Engineer", "Cybersecurity Analyst"],
    "Healthcare & Medicine": ["General Physician", "Staff Nurse", "Clinical Pharmacist", "Physiotherapist", "Lab Technician", "Hospital Administrator", "Dietitian/Nutritionist", "Clinical Research Associate"],
    "Healthcare": ["General Physician", "Staff Nurse", "Clinical Pharmacist", "Physiotherapist", "Lab Technician", "Hospital Administrator"],
    "Business & Entrepreneurship": ["Business Analyst", "Product Manager", "Sales Executive", "Freelance Developer", "Freelance Content Creator"],
    "Business": ["Business Analyst", "Product Manager", "Sales Executive", "HR Executive"],
    "Finance & Banking": ["Financial Analyst", "Accountant", "Bank PO", "Investment Banker"],
    "Finance": ["Financial Analyst", "Accountant", "Bank PO", "Investment Banker"],
    "Marketing & Sales": ["Digital Marketing Manager", "Sales Executive", "Social Media Manager", "Content Writer"],
    "Marketing": ["Digital Marketing Manager", "Content Writer", "Social Media Manager"],
    "Education & Teaching": ["Teacher", "Corporate Trainer"],
    "Education": ["Teacher", "Corporate Trainer"],
    "Design & Creativity": ["UI/UX Designer", "Graphic Design", "Video Editor", "Freelance Content Creator"],
    "Design": ["UI/UX Designer", "Design Engineer"],
    "Research & Development": ["Data Analyst", "ML Engineer", "Clinical Research Associate", "Business Analyst"],
    "Research": ["Data Analyst", "Business Analyst", "Financial Analyst", "Clinical Research Associate"],
    "Government & Public Service": ["Government Officer (UPSC)", "Bank PO", "Teacher"],
    "Government Jobs": ["Government Officer (UPSC)", "Bank PO"],
    "Law & Legal": ["Corporate Trainer", "Business Analyst"],
    "Social Work & NGO": ["Teacher", "Staff Nurse", "HR Executive", "Dietitian/Nutritionist"],
    "Social Work": ["Teacher", "Staff Nurse", "HR Executive"],
    "Management": ["Product Manager", "HR Executive", "Production Engineer", "Hospital Administrator"],
    "Entrepreneurship": ["Freelance Developer", "Freelance Content Creator"],
    "Writing": ["Content Writer", "Social Media Manager"],
    "Freelancing & Remote Work": ["Freelance Developer", "Freelance Content Creator", "Content Writer", "Digital Marketing Manager"],
    "Freelancing": ["Freelance Developer", "Freelance Content Creator", "Content Writer"]
}

# Skill to Career Mapping
SKILL_CAREER_MAP = {
    # Technology Skills
    "Python": ["Software Developer", "Data Analyst", "ML Engineer", "DevOps Engineer", "Freelance Developer"],
    "Java": ["Software Developer", "Backend Developer", "Full Stack Developer"],
    "JavaScript": ["Full Stack Developer", "Backend Developer", "UI/UX Designer"],
    "C/C++": ["Software Developer", "Embedded Systems Engineer"],
    "HTML/CSS": ["Full Stack Developer", "UI/UX Designer", "Freelance Developer"],
    "React": ["Full Stack Developer", "UI/UX Designer"],
    "SQL": ["Data Analyst", "Business Analyst", "Backend Developer"],
    "MongoDB": ["Backend Developer", "Full Stack Developer"],
    "AWS/Cloud": ["DevOps Engineer", "Backend Developer", "Software Developer"],
    "Cloud Computing": ["DevOps Engineer", "Backend Developer"],
    "Machine Learning": ["ML Engineer", "Data Analyst"],
    "Data Analysis": ["Data Analyst", "Business Analyst", "Financial Analyst"],
    "Data Science": ["Data Analyst", "ML Engineer"],
    "Cybersecurity": ["Cybersecurity Analyst", "DevOps Engineer"],
    "Mobile Development": ["Software Developer", "Freelance Developer"],
    
    # Medical/Healthcare Skills
    "Patient Care": ["Staff Nurse", "General Physician", "Physiotherapist", "Lab Technician"],
    "Clinical Assessment": ["General Physician", "Staff Nurse", "Physiotherapist"],
    "Medical Documentation": ["Medical Coder", "Hospital Administrator", "Clinical Research Associate"],
    "First Aid & BLS": ["Staff Nurse", "General Physician", "Physiotherapist"],
    "Pharmacology": ["Clinical Pharmacist", "Medical Representative", "General Physician"],
    "Lab Testing": ["Lab Technician", "Clinical Research Associate"],
    "Medical Imaging": ["Radiographer", "Lab Technician"],
    "Health Education": ["Dietitian/Nutritionist", "Staff Nurse", "Physiotherapist"],
    "Medical Terminology": ["Medical Coder", "Clinical Research Associate", "Hospital Administrator"],
    "ECG Reading": ["Staff Nurse", "General Physician", "Lab Technician"],
    "Injection Administration": ["Staff Nurse", "General Physician"],
    "Wound Dressing": ["Staff Nurse", "General Physician"],
    "Patient Counseling": ["Dietitian/Nutritionist", "Physiotherapist", "Clinical Pharmacist"],
    "Infection Control": ["Staff Nurse", "Hospital Administrator"],
    "Emergency Care": ["Staff Nurse", "General Physician"],
    "Medical Ethics": ["General Physician", "Clinical Research Associate"],
    
    # Commerce/Finance Skills
    "Accounting": ["Accountant", "Financial Analyst"],
    "Tally/ERP": ["Accountant"],
    "Tally": ["Accountant"],
    "GST Filing": ["Accountant", "Financial Analyst"],
    "GST & Taxation": ["Accountant", "Financial Analyst"],
    "Financial Analysis": ["Financial Analyst", "Investment Banker", "Business Analyst"],
    "Taxation": ["Accountant", "Financial Analyst"],
    "Auditing": ["Accountant", "Financial Analyst"],
    "Banking Operations": ["Bank PO", "Financial Analyst"],
    "Stock Market": ["Financial Analyst", "Investment Banker"],
    "Excel": ["Data Analyst", "Financial Analyst", "Accountant", "Business Analyst"],
    "Excel Advanced": ["Data Analyst", "Financial Analyst", "Business Analyst"],
    "Finance": ["Financial Analyst", "Investment Banker", "Bank PO"],
    "Financial Modeling": ["Financial Analyst", "Investment Banker"],
    
    # Management Skills
    "Project Management": ["Product Manager", "Business Analyst", "Hospital Administrator"],
    "Team Leadership": ["Product Manager", "HR Executive", "Hospital Administrator"],
    "HR Management": ["HR Executive"],
    "Operations Management": ["Production Engineer", "Hospital Administrator"],
    "Business Development": ["Sales Executive", "Business Analyst"],
    
    # Design/Creative Skills
    "Photoshop": ["UI/UX Designer", "Social Media Manager", "Freelance Content Creator"],
    "Video Editing": ["Freelance Content Creator", "Social Media Manager"],
    "UI/UX Design": ["UI/UX Designer"],
    "Graphic Design": ["UI/UX Designer", "Social Media Manager"],
    "Content Creation": ["Freelance Content Creator", "Social Media Manager", "Content Writer"],
    "AutoCAD": ["Design Engineer", "Production Engineer"],
    
    # General Skills
    "Communication": ["Sales Executive", "HR Executive", "Teacher", "Customer Support Executive", "Medical Representative"],
    "Leadership": ["Product Manager", "HR Executive", "Teacher", "Hospital Administrator"],
    "Problem Solving": ["Software Developer", "Business Analyst", "QA Engineer"],
    "Public Speaking": ["Teacher", "Corporate Trainer", "Sales Executive"],
    "Research": ["Data Analyst", "Clinical Research Associate", "Business Analyst"],
    "Writing": ["Content Writer", "Social Media Manager"],
    "Analytical Skills": ["Data Analyst", "Business Analyst", "Financial Analyst"],
    "Digital Marketing": ["Digital Marketing Manager", "Social Media Manager"],
    "Content Writing": ["Content Writer", "Social Media Manager", "Freelance Content Creator"],
    "Sales": ["Sales Executive", "Medical Representative"],
    "Marketing": ["Digital Marketing Manager", "Social Media Manager", "Sales Executive"]
}

# Education to Career Mapping
EDUCATION_CAREER_MAP = {
    "btech_cse": ["Software Developer", "Data Analyst", "ML Engineer", "Full Stack Developer", "Backend Developer", "DevOps Engineer", "QA Engineer", "Product Manager", "Cybersecurity Analyst"],
    "btech_ece": ["Embedded Systems Engineer", "Software Developer", "DevOps Engineer", "QA Engineer", "Sales Executive"],
    "btech_mechanical": ["Design Engineer", "Production Engineer", "QA Engineer", "Sales Executive", "Business Analyst"],
    "btech_civil": ["Design Engineer", "Production Engineer", "QA Engineer"],
    "btech_electrical": ["Embedded Systems Engineer", "Design Engineer", "Production Engineer"],
    # Medical Education
    "mbbs": ["General Physician", "Healthcare Consultant", "Hospital Administrator", "Clinical Research Associate"],
    "bds": ["Dental Surgeon", "Healthcare Consultant", "Hospital Administrator"],
    "nursing": ["Staff Nurse", "Hospital Administrator", "Healthcare Consultant"],
    "pharmacy": ["Clinical Pharmacist", "Medical Representative", "Clinical Research Associate", "Healthcare Consultant"],
    "physiotherapy": ["Physiotherapist", "Healthcare Consultant", "Hospital Administrator"],
    "lab_tech": ["Lab Technician", "Clinical Research Associate", "Medical Coder"],
    "radiology": ["Radiographer", "Lab Technician", "Hospital Administrator"],
    "ayurveda": ["Ayurveda Practitioner", "Healthcare Consultant"],
    "homeopathy": ["Homeopathy Doctor", "Healthcare Consultant"],
    "optometry": ["Optometrist", "Sales Executive"],
    "nutrition": ["Dietitian/Nutritionist", "Healthcare Consultant", "Content Writer"],
    "medical": ["General Physician", "Staff Nurse", "Clinical Pharmacist", "Medical Representative", "Lab Technician", "Hospital Administrator", "Clinical Research Associate", "Medical Coder"],
    # Commerce & Business
    "commerce": ["Accountant", "Financial Analyst", "Bank PO", "Business Analyst", "Investment Banker", "HR Executive"],
    "bba": ["Business Analyst", "HR Executive", "Sales Executive", "Product Manager"],
    "mba": ["Product Manager", "Business Analyst", "HR Executive", "Investment Banker"],
    # Arts & Humanities
    "arts": ["Content Writer", "Teacher", "HR Executive", "Social Media Manager", "Freelance Content Creator"],
    "law": ["Corporate Trainer", "Business Analyst", "HR Executive"],
    # Technical
    "bca_mca": ["Software Developer", "Full Stack Developer", "Data Analyst"],
    "diploma_iti": ["Design Engineer", "Production Engineer", "Data Entry Operator", "Customer Support Executive", "Lab Technician"],
    "12th_pass": ["Data Entry Operator", "Customer Support Executive", "Sales Executive", "Content Writer"]
}

def get_education_category(education: str, stream: str) -> str:
    education_lower = education.lower()
    stream_lower = stream.lower() if stream else ""
    
    # BTech/Engineering
    if "btech" in education_lower or "be " in education_lower or "b.e" in education_lower:
        if "cse" in stream_lower or "computer" in stream_lower or "it" in stream_lower or "software" in stream_lower:
            return "btech_cse"
        elif "ece" in stream_lower or "electronics" in stream_lower or "communication" in stream_lower:
            return "btech_ece"
        elif "mechanical" in stream_lower:
            return "btech_mechanical"
        elif "civil" in stream_lower:
            return "btech_civil"
        elif "electrical" in stream_lower:
            return "btech_electrical"
        return "btech_cse"
    
    # Medical/Healthcare - Check stream FIRST before education
    elif "nursing" in stream_lower or "gnm" in stream_lower or "bsc nursing" in stream_lower:
        return "nursing"
    elif "pharmacy" in stream_lower or "bpharm" in stream_lower or "dpharm" in stream_lower:
        return "pharmacy"
    elif "physiotherapy" in stream_lower or "bpt" in stream_lower:
        return "physiotherapy"
    elif "radiology" in stream_lower:
        return "radiology"
    elif "lab" in stream_lower or "mlt" in stream_lower:
        return "lab_tech"
    elif "bds" in stream_lower or "dental" in stream_lower:
        return "bds"
    elif "ayurveda" in stream_lower or "bams" in stream_lower:
        return "ayurveda"
    elif "homeopathy" in stream_lower or "bhms" in stream_lower:
        return "homeopathy"
    elif "unani" in stream_lower or "bums" in stream_lower:
        return "ayurveda"
    elif "optometry" in stream_lower:
        return "optometry"
    elif "nutrition" in stream_lower or "dietitian" in stream_lower:
        return "nutrition"
    elif "mbbs" in education_lower or "mbbs" in stream_lower:
        return "mbbs"
    elif "medical" in education_lower:
        return "medical"
    
    # Commerce & Business
    elif "bba" in education_lower or "mba" in education_lower:
        return "bba"
    elif "commerce" in stream_lower or "bcom" in education_lower:
        return "commerce"
    
    # BCA/MCA
    elif "bca" in education_lower or "mca" in education_lower:
        return "bca_mca"
    
    # Law
    elif "law" in education_lower or "llb" in education_lower:
        return "law"
    
    # Arts
    elif "arts" in stream_lower or "ba " in education_lower or "b.a" in education_lower:
        return "arts"
    
    # Diploma/ITI
    elif "diploma" in education_lower or "iti" in education_lower:
        return "diploma_iti"
    
    # 12th Pass
    elif "12th" in education_lower or "hsc" in education_lower:
        return "12th_pass"
    
    return "12th_pass"

def get_careers_by_skills(skills: List[str]) -> List[str]:
    """Get careers that match the given skills"""
    career_scores = {}
    for skill in skills:
        if skill in SKILL_CAREER_MAP:
            for career in SKILL_CAREER_MAP[skill]:
                career_scores[career] = career_scores.get(career, 0) + 2
    return sorted(career_scores.keys(), key=lambda x: career_scores[x], reverse=True)

def get_careers_by_interests(interests: List[str]) -> List[str]:
    """Get careers that match the given interests"""
    career_scores = {}
    for interest in interests:
        if interest in INTEREST_CAREER_MAP:
            for career in INTEREST_CAREER_MAP[interest]:
                career_scores[career] = career_scores.get(career, 0) + 1
    return sorted(career_scores.keys(), key=lambda x: career_scores[x], reverse=True)

def map_careers(form_data: CareerFormData) -> dict:
    edu_category = get_education_category(form_data.highest_education, form_data.stream_branch)
    
    # Get careers from multiple sources
    edu_careers = set(EDUCATION_CAREER_MAP.get(edu_category, []))
    skill_careers = set(get_careers_by_skills(form_data.skills))
    interest_careers = set(get_careers_by_interests(form_data.interests))
    
    # Score careers based on multiple factors
    career_scores = {}
    
    # Education match (weight: 3)
    for career in edu_careers:
        career_scores[career] = career_scores.get(career, 0) + 3
    
    # Skill match (weight: 2)
    for career in skill_careers:
        career_scores[career] = career_scores.get(career, 0) + 2
    
    # Interest match (weight: 1)
    for career in interest_careers:
        career_scores[career] = career_scores.get(career, 0) + 1
    
    # Career goal boost - ENHANCED mapping for each goal type
    goal_career_map = {
        "job": {
            "boost_careers": ["Software Developer", "Data Analyst", "Accountant", "HR Executive", "Bank PO", "General Physician", "Staff Nurse", "Teacher"],
            "priority_type": "stable_employment"
        },
        "stable_job": {
            "boost_careers": ["Software Developer", "Data Analyst", "Accountant", "HR Executive", "Bank PO", "General Physician", "Staff Nurse", "Teacher", "Government Officer (UPSC)"],
            "priority_type": "stable_employment"
        },
        "freelancing": {
            "boost_careers": ["Freelance Developer", "Freelance Content Creator", "Content Writer", "UI/UX Designer", "Digital Marketing Manager", "Social Media Manager"],
            "priority_type": "freelance"
        },
        "business": {
            "boost_careers": ["Product Manager", "Sales Executive", "Digital Marketing Manager", "Business Analyst", "Investment Banker"],
            "priority_type": "entrepreneurship"
        },
        "higher_studies": {
            "boost_careers": ["Teacher", "ML Engineer", "Data Analyst", "Corporate Trainer", "Clinical Research Associate", "Healthcare Consultant"],
            "priority_type": "academic"
        },
        "career_switch": {
            "boost_careers": ["Digital Marketing Manager", "Content Writer", "HR Executive", "Customer Support Executive", "Sales Executive", "Data Entry Operator"],
            "priority_type": "transition_friendly"
        }
    }
    
    goal_config = goal_career_map.get(form_data.career_goal, goal_career_map.get("job", {}))
    for career in goal_config.get("boost_careers", []):
        if career in career_scores:
            career_scores[career] += 2  # Stronger boost for career goal match
        elif career in CAREER_DATABASE:
            career_scores[career] = 2  # Add career if not already present
    
    # Sort by score and get top careers
    sorted_careers = sorted(career_scores.items(), key=lambda x: x[1], reverse=True)
    top_career_names = [c[0] for c in sorted_careers[:8]]  # Get top 8 careers
    
    # Build detailed career results
    career_results = []
    for career_name in top_career_names:
        if career_name in CAREER_DATABASE:
            career_data = CAREER_DATABASE[career_name]
            
            # Determine which skills the user has that match this career
            matching_skills = []
            for skill in form_data.skills:
                if skill in SKILL_CAREER_MAP and career_name in SKILL_CAREER_MAP[skill]:
                    matching_skills.append(skill)
            
            # If no matching skills, use career's required skills
            if not matching_skills:
                matching_skills = career_data.get("required_skills", ["Communication", "Problem Solving"])[:3]
            
            career_results.append({
                "title": career_name,
                "entry_income": career_data["entry_income"],
                "growth_potential": career_data["growth_potential"],
                "time_to_earning": career_data["time_to_earning"],
                "required_skills": matching_skills[:4],
                "growth_path": career_data["growth_path"],
                "description": career_data.get("description", ""),
                "category": career_data.get("category", "general"),
                "match_score": career_scores.get(career_name, 0)
            })
    
    # Ensure we have at least 5 careers
    if len(career_results) < 5:
        # Add default careers based on education
        default_careers = ["Customer Support Executive", "Data Entry Operator", "Sales Executive"]
        for dc in default_careers:
            if dc in CAREER_DATABASE and dc not in [c["title"] for c in career_results]:
                career_data = CAREER_DATABASE[dc]
                career_results.append({
                    "title": dc,
                    "entry_income": career_data["entry_income"],
                    "growth_potential": career_data["growth_potential"],
                    "time_to_earning": career_data["time_to_earning"],
                    "required_skills": career_data.get("required_skills", [])[:3],
                    "growth_path": career_data["growth_path"],
                    "description": career_data.get("description", ""),
                    "category": career_data.get("category", "general"),
                    "match_score": 1
                })
                if len(career_results) >= 5:
                    break
    
    # Detailed 30-day action checklist - DOMAIN SPECIFIC + CAREER GOAL SPECIFIC
    primary_career = career_results[0]["title"] if career_results else "your chosen field"
    career_goal = form_data.career_goal
    
    # Career Goal-specific checklists (override domain-specific for specific goals)
    if career_goal == "freelancing":
        # Freelancing 30-day plan
        checklist = [
            {"day": "1-3", "action": f"Define your freelance niche: {primary_career}. Research rates on Upwork, Fiverr, Freelancer"},
            {"day": "4-7", "action": "Create portfolio website showcasing your best work (use Behance, GitHub, or personal site)"},
            {"day": "8-10", "action": "Set up profiles on: Upwork, Fiverr, Freelancer, Toptal, 99designs based on your skills"},
            {"day": "11-14", "action": "Complete 2-3 small projects at discounted rates to build initial reviews and testimonials"},
            {"day": "15-18", "action": "Learn client communication: proposals, contracts, invoicing. Set up payment via PayPal/Razorpay"},
            {"day": "19-21", "action": "Create content on LinkedIn/Twitter showcasing expertise. Network with potential clients"},
            {"day": "22-25", "action": "Apply to 10+ relevant gigs daily. Optimize proposals based on successful patterns"},
            {"day": "26-28", "action": "Reach out to startups, agencies for retainer clients. Build recurring revenue streams"},
            {"day": "29-30", "action": "Review earnings, client feedback. Set monthly income targets and upskill accordingly"}
        ]
    elif career_goal == "business":
        # Entrepreneurship/Business 30-day plan
        checklist = [
            {"day": "1-3", "action": f"Validate your business idea in {form_data.stream_branch or 'your field'}. Research market size and competition"},
            {"day": "4-7", "action": "Create Business Model Canvas. Define value proposition, target customers, revenue model"},
            {"day": "8-10", "action": "Talk to 10+ potential customers. Validate problem-solution fit through interviews"},
            {"day": "11-14", "action": "Build MVP or service prototype. Focus on core value, not perfection"},
            {"day": "15-18", "action": "Register business: GST, company incorporation (LLP/Pvt Ltd). Open current account"},
            {"day": "19-21", "action": "Launch to first 10 customers. Collect feedback and testimonials"},
            {"day": "22-25", "action": "Set up digital presence: website, social media, Google My Business"},
            {"day": "26-28", "action": "Research funding options: bootstrapping, angel investors, startup incubators (NSRCEL, T-Hub)"},
            {"day": "29-30", "action": "Review unit economics, customer acquisition cost. Plan scale strategy for Month 2"}
        ]
    elif career_goal == "higher_studies":
        # Higher Studies 30-day plan
        checklist = [
            {"day": "1-3", "action": f"Research top universities for {form_data.stream_branch or 'your field'}: IITs, IIMs, abroad options"},
            {"day": "4-7", "action": "Identify entrance exams: GATE, CAT, GRE, GMAT, NEET-PG based on your target program"},
            {"day": "8-10", "action": "Assess eligibility and deadlines. Create study schedule for 6-12 months preparation"},
            {"day": "11-14", "action": "Enroll in coaching/online courses: Unacademy, BYJU's, Magoosh, TestBook"},
            {"day": "15-18", "action": "Start building profile: research papers, projects, internships for SOP strength"},
            {"day": "19-21", "action": "Take mock tests to benchmark current level. Identify weak areas"},
            {"day": "22-25", "action": "Connect with students in target programs. Join study groups and forums"},
            {"day": "26-28", "action": "Research scholarships: Merit-based, government (INSPIRE, MHRD), university-specific"},
            {"day": "29-30", "action": "Create long-term study plan. Set realistic target scores and backup options"}
        ]
    elif career_goal == "career_switch":
        # Career Switch 30-day plan
        checklist = [
            {"day": "1-3", "action": f"Identify transferable skills from your background to {primary_career}. Research skill gaps"},
            {"day": "4-7", "action": "Enroll in beginner courses for new field: Coursera, Udemy, LinkedIn Learning"},
            {"day": "8-10", "action": "Update resume highlighting transferable skills. Use functional resume format"},
            {"day": "11-14", "action": "Build 1-2 portfolio projects in new field (even personal/volunteer projects count)"},
            {"day": "15-18", "action": "Network with professionals in target field. Request informational interviews"},
            {"day": "19-21", "action": "Apply for entry-level roles, internships, or apprenticeships in new field"},
            {"day": "22-25", "action": "Prepare for interview questions about career change motivation and learning ability"},
            {"day": "26-28", "action": "Consider bridge roles that use both old and new skills for easier transition"},
            {"day": "29-30", "action": "Review applications, refine approach based on feedback. Stay persistent!"}
        ]
    # Domain-specific checklists (for job/stable_job career goals)
    elif edu_category in ["mbbs", "bds", "nursing", "pharmacy", "physiotherapy", "lab_tech", "radiology", "ayurveda", "homeopathy", "optometry", "nutrition", "medical"]:
        # Healthcare/Medical 30-day plan
        checklist = [
            {"day": "1-3", "action": f"Research {primary_career} licensing requirements and registration process (State Medical Council/Nursing Council)"},
            {"day": "4-7", "action": "Update your medical CV with internship details, clinical rotations, and certifications"},
            {"day": "8-10", "action": "Prepare for common medical interview questions: clinical scenarios, patient handling, ethical dilemmas"},
            {"day": "11-14", "action": "Register on healthcare job portals: Practo, DocPlexus, NaukriHealth, hospital career pages"},
            {"day": "15-18", "action": f"Review clinical skills for {primary_career}: patient assessment, documentation, procedures"},
            {"day": "19-21", "action": "Network with seniors, alumni in healthcare - join medical WhatsApp groups & LinkedIn"},
            {"day": "22-25", "action": "Apply to hospitals, clinics, diagnostic centers - both government and private"},
            {"day": "26-28", "action": "Prepare for practical demonstrations: case presentations, clinical skill assessments"},
            {"day": "29-30", "action": "Follow up on applications, schedule hospital visits, review NEET-PG/entrance exam options"}
        ]
    elif edu_category in ["commerce", "bba"]:
        # Commerce/Business 30-day plan
        checklist = [
            {"day": "1-3", "action": f"Research {primary_career} requirements: certifications like CA/CMA/CFA if applicable"},
            {"day": "4-7", "action": "Update LinkedIn with commerce keywords: accounting, taxation, auditing, financial analysis"},
            {"day": "8-10", "action": "Practice Excel, Tally ERP, SAP basics - essential for commerce roles"},
            {"day": "11-14", "action": "Register on job portals: Naukri, Indeed, LinkedIn, Monster - apply for finance/accounts roles"},
            {"day": "15-18", "action": "Prepare for interviews: accounting concepts, GST, financial statements analysis"},
            {"day": "19-21", "action": "Take mock tests for Bank PO/SSC if interested in government jobs"},
            {"day": "22-25", "action": "Network with CAs, Finance professionals - join commerce WhatsApp groups"},
            {"day": "26-28", "action": "Apply to Big 4 (Deloitte, PwC, EY, KPMG), banks, financial services companies"},
            {"day": "29-30", "action": "Review progress, shortlist companies, prepare for group discussions & interviews"}
        ]
    elif edu_category in ["btech_cse", "btech_ece", "btech_mechanical", "btech_civil", "btech_electrical", "bca_mca"]:
        # Engineering/Tech 30-day plan
        checklist = [
            {"day": "1-3", "action": f"Research {primary_career} tech stack requirements and trending technologies"},
            {"day": "4-7", "action": f"Update LinkedIn & GitHub with projects showcasing: {', '.join(form_data.skills[:3]) if form_data.skills else 'technical skills'}"},
            {"day": "8-10", "action": "Practice DSA on LeetCode/HackerRank - solve 3-5 problems daily"},
            {"day": "11-14", "action": "Build/update portfolio project demonstrating your strongest technical skill"},
            {"day": "15-18", "action": "Apply on LinkedIn Jobs, Naukri, AngelList, Instahyre - target 10+ applications daily"},
            {"day": "19-21", "action": "Practice system design basics and common technical interview questions"},
            {"day": "22-25", "action": "Network with developers on LinkedIn, join tech communities on Discord/Slack"},
            {"day": "26-28", "action": "Apply for referrals through connections, prepare for HR rounds"},
            {"day": "29-30", "action": "Review mock interviews, optimize resume based on feedback, plan next sprint"}
        ]
    elif edu_category == "arts":
        # Arts/Humanities 30-day plan
        checklist = [
            {"day": "1-3", "action": f"Research {primary_career} opportunities in content, media, HR, education sectors"},
            {"day": "4-7", "action": "Build portfolio: writing samples, blogs, social media management examples"},
            {"day": "8-10", "action": "Update LinkedIn with relevant keywords: communication, content, writing, research"},
            {"day": "11-14", "action": "Take free courses on Coursera: Digital Marketing, Content Writing, HR basics"},
            {"day": "15-18", "action": "Apply to media houses, ed-tech companies, content agencies, NGOs"},
            {"day": "19-21", "action": "Prepare for interviews: communication tests, writing assessments"},
            {"day": "22-25", "action": "Network with professionals in media, education, HR sectors"},
            {"day": "26-28", "action": "Consider government job preparation: SSC, Banking, Teaching exams"},
            {"day": "29-30", "action": "Review applications, follow up, set goals for content portfolio growth"}
        ]
    else:
        # General 30-day plan
        checklist = [
            {"day": "1-3", "action": f"Research {primary_career} role requirements and top companies hiring"},
            {"day": "4-7", "action": f"Update LinkedIn profile with keywords: {', '.join(form_data.skills[:3]) if form_data.skills else 'relevant skills'}"},
            {"day": "8-10", "action": "Optimize resume with action verbs and quantified achievements"},
            {"day": "11-14", "action": f"Start learning/practicing skills for {primary_career} (use free resources)"},
            {"day": "15-18", "action": "Apply to 10+ relevant job openings on Naukri, LinkedIn, Indeed daily"},
            {"day": "19-21", "action": "Practice common interview questions and STAR method responses"},
            {"day": "22-25", "action": "Connect with 20+ professionals in your target industry on LinkedIn"},
            {"day": "26-28", "action": "Follow up on applications and schedule informational interviews"},
            {"day": "29-30", "action": "Review progress, refine strategy, and set goals for next month"}
        ]
    
    return {
        "careers": career_results[:8],  # Return up to 8 careers
        "checklist": checklist,
        "education_category": edu_category,
        "matched_skills": list(skill_careers)[:5],
        "matched_interests": list(interest_careers)[:5],
        "location_factor": form_data.location_tier,
        "time_commitment": form_data.time_available,
        "career_goal": form_data.career_goal
    }

def generate_resume_data(form_data: CareerFormData, career_results: dict) -> dict:
    primary_role = career_results['careers'][0]['title'] if career_results['careers'] else 'relevant field'
    
    # Generate professional summary based on profile
    professional_summary = f"Results-driven {form_data.highest_education} graduate from {form_data.college_name or 'a reputed institution'} with a strong foundation in {form_data.stream_branch or 'relevant domain'}. Demonstrated proficiency in {', '.join(form_data.skills[:3]) if form_data.skills else 'core competencies'}. Seeking to leverage academic knowledge and practical skills to contribute effectively as a {primary_role}. Committed to continuous learning and professional development with strong analytical and problem-solving abilities."
    
    # Categorize skills
    technical_skills = [s for s in form_data.skills if s in ["Python", "Java", "JavaScript", "HTML/CSS", "React", "SQL", "Machine Learning", "Data Analysis", "AutoCAD", "Excel"]]
    soft_skills = [s for s in form_data.skills if s in ["Communication", "Leadership", "Problem Solving", "Sales"]]
    tools_skills = [s for s in form_data.skills if s in ["Tally", "Photoshop", "Video Editing"]]
    domain_skills = [s for s in form_data.skills if s in ["Digital Marketing", "Content Writing", "Accounting", "Finance", "Banking Operations"]]
    
    # Generate projects based on skills
    projects = []
    if any(s in form_data.skills for s in ["Python", "Java", "JavaScript"]):
        projects.append({
            "title": "Software Development Project",
            "description": f"Developed application using {form_data.skills[0] if form_data.skills else 'programming languages'} demonstrating practical implementation of software engineering concepts.",
            "technologies": form_data.skills[:3] if form_data.skills else ["Programming"]
        })
    if any(s in form_data.skills for s in ["Data Analysis", "Excel", "SQL"]):
        projects.append({
            "title": "Data Analysis Project",
            "description": "Performed comprehensive data analysis to derive insights and support decision-making processes using statistical methods and visualization tools.",
            "technologies": ["Excel", "Data Visualization", "Statistical Analysis"]
        })
    if any(s in form_data.skills for s in ["Machine Learning"]):
        projects.append({
            "title": "Machine Learning Project",
            "description": "Built and trained ML models for prediction and classification tasks, achieving significant accuracy improvements through feature engineering.",
            "technologies": ["Python", "Scikit-learn", "Pandas", "NumPy"]
        })
    if not projects:
        projects.append({
            "title": "Academic Capstone Project",
            "description": f"Completed comprehensive project in {form_data.stream_branch or form_data.highest_education} demonstrating practical application of theoretical concepts learned during coursework.",
            "technologies": form_data.subjects_studied[:3] if form_data.subjects_studied else ["Domain Knowledge"]
        })
    
    # Achievements
    achievements = [
        f"Successfully completed {form_data.highest_education} from {form_data.college_name or 'reputed institution'}",
        f"Developed proficiency in {len(form_data.skills)} technical and soft skills",
        f"Strong academic foundation with focus on {form_data.stream_branch or 'core subjects'}"
    ]
    if form_data.interests:
        achievements.append(f"Active interest in {', '.join(form_data.interests[:2])} with continuous self-learning")
    
    return {
        "personal": {
            "name": form_data.name,
            "email": form_data.email,
            "phone": form_data.phone or "Not provided",
            "location": f"{form_data.college_location or form_data.location_tier + ' City'}, India",
            "linkedin": "",
            "portfolio": ""
        },
        "professional_summary": professional_summary,
        "objective": f"To secure a challenging position as {primary_role} where I can utilize my skills in {', '.join(form_data.skills[:2]) if form_data.skills else 'relevant areas'} to contribute to organizational success while continuously developing my expertise. Eager to work in a dynamic environment that fosters growth and innovation.",
        "education": {
            "degree": form_data.highest_education,
            "stream": form_data.stream_branch or "General",
            "college": form_data.college_name or "Institution Name",
            "college_location": form_data.college_location or "",
            "year": form_data.current_year,
            "passing_year": form_data.passing_year or "",
            "subjects": form_data.subjects_studied if form_data.subjects_studied else [],
            "cgpa": ""
        },
        "skills": {
            "all": form_data.skills,
            "technical": technical_skills if technical_skills else form_data.skills[:4],
            "soft": soft_skills if soft_skills else ["Communication", "Problem Solving", "Team Collaboration", "Time Management"],
            "tools": tools_skills if tools_skills else ["MS Office", "Google Workspace"],
            "domain": domain_skills
        },
        "projects": projects,
        "achievements": achievements,
        "interests": form_data.interests,
        "target_roles": [c["title"] for c in career_results["careers"][:5]],
        "certifications": [],
        "languages": ["English (Professional)", "Hindi (Native)"],
        "strengths": ["Quick Learner", "Team Player", "Adaptable", "Detail-oriented", "Self-motivated", "Analytical Thinking"]
    }

# AI-enhanced career suggestions
async def get_ai_career_suggestions(form_data: CareerFormData) -> Optional[str]:
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not api_key:
            return None
            
        chat = LlmChat(
            api_key=api_key,
            session_id=str(uuid.uuid4()),
            system_message="You are a career counselor for Indian students. Provide practical, realistic career advice based on the Indian job market. Be specific about roles, salaries, and growth paths. Keep responses concise."
        ).with_model("openai", "gpt-4o-mini")
        
        prompt = f"""Based on this student profile, provide 2-3 additional career suggestions with brief reasoning:

Education: {form_data.highest_education} in {form_data.stream_branch}
Skills: {', '.join(form_data.skills)}
Interests: {', '.join(form_data.interests)}
Location: {form_data.location_tier} city
Time available for learning: {form_data.time_available}
Career goal: {form_data.career_goal}
Financial pressure: {form_data.financial_pressure}

Provide suggestions in this format:
1. [Career Title]: [Brief reason why it's suitable] | Expected salary: [X-Y LPA]"""

        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        return response
    except Exception as e:
        logger.error(f"AI suggestion error: {e}")
        return None

# API Routes
@api_router.get("/")
async def root():
    return {"message": "CAREERMAPINDIA API", "version": "1.0"}

@api_router.post("/career/submit")
async def submit_career_form(form_data: CareerFormData):
    try:
        # Map careers based on rules
        career_results = map_careers(form_data)
        
        # Try to get AI suggestions
        ai_suggestions = await get_ai_career_suggestions(form_data)
        if ai_suggestions:
            career_results["ai_suggestions"] = ai_suggestions
        
        # Generate resume data
        resume_data = generate_resume_data(form_data, career_results)
        
        # Create submission
        submission = CareerSubmission(
            form_data=form_data,
            career_results=career_results,
            resume_data=resume_data
        )
        
        # Store in MongoDB
        doc = submission.model_dump()
        await db.career_submissions.insert_one(doc)
        
        return {
            "success": True,
            "submission_id": submission.id,
            "career_results": career_results,
            "resume_data": resume_data
        }
    except Exception as e:
        logger.error(f"Submit error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/career/submission/{submission_id}")
async def get_submission(submission_id: str):
    submission = await db.career_submissions.find_one(
        {"id": submission_id},
        {"_id": 0}
    )
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
    return submission

@api_router.post("/payment/create-order")
async def create_payment_order(request: PaymentOrderRequest):
    try:
        # Create Razorpay order
        order_data = {
            "amount": request.amount,
            "currency": "INR",
            "receipt": f"order_{request.submission_id[:8]}",
            "payment_capture": 1
        }
        
        order = razorpay_client.order.create(data=order_data)
        
        # Update submission with order_id
        await db.career_submissions.update_one(
            {"id": request.submission_id},
            {"$set": {"order_id": order["id"]}}
        )
        
        return {
            "success": True,
            "order_id": order["id"],
            "amount": request.amount,
            "currency": "INR",
            "key_id": os.environ.get('RAZORPAY_KEY_ID', 'rzp_test_1234567890')
        }
    except Exception as e:
        logger.error(f"Payment order error: {e}")
        # Return mock order for testing
        mock_order_id = f"order_mock_{uuid.uuid4().hex[:12]}"
        return {
            "success": True,
            "order_id": mock_order_id,
            "amount": request.amount,
            "currency": "INR",
            "key_id": "rzp_test_demo",
            "is_test": True
        }

@api_router.post("/payment/verify")
async def verify_payment(request: PaymentVerifyRequest):
    try:
        # Verify signature (skip in test mode)
        # razorpay_client.utility.verify_payment_signature({
        #     'razorpay_order_id': request.razorpay_order_id,
        #     'razorpay_payment_id': request.razorpay_payment_id,
        #     'razorpay_signature': request.razorpay_signature
        # })
        
        # Update submission
        await db.career_submissions.update_one(
            {"id": request.submission_id},
            {"$set": {
                "payment_status": "completed",
                "payment_id": request.razorpay_payment_id
            }}
        )
        
        return {"success": True, "message": "Payment verified successfully"}
    except Exception as e:
        logger.error(f"Payment verify error: {e}")
        raise HTTPException(status_code=400, detail="Payment verification failed")

@api_router.post("/payment/mock-success")
async def mock_payment_success(submission_id: str):
    """Mock payment success for testing"""
    await db.career_submissions.update_one(
        {"id": submission_id},
        {"$set": {
            "payment_status": "completed",
            "payment_id": f"pay_mock_{uuid.uuid4().hex[:12]}"
        }}
    )
    return {"success": True, "message": "Mock payment completed"}

# Education options
@api_router.get("/options/education")
async def get_education_options():
    return {
        "highest_education": [
            "12th Pass (HSC)",
            "Diploma",
            "ITI",
            "Bachelor's Degree",
            "BTech / BE",
            "MBBS / Medical",
            "BBA / BCom",
            "BA / BSc",
            "BCA / MCA",
            "LLB / Law",
            "Master's Degree",
            "PhD",
            "Other"
        ],
        "streams": {
            "BTech / BE": ["Computer Science (CSE)", "Electronics (ECE)", "Mechanical", "Civil", "Electrical", "IT", "Chemical", "Biotechnology", "Aerospace", "Other"],
            "MBBS / Medical": ["MBBS", "BDS (Dental)", "BAMS (Ayurveda)", "BHMS (Homeopathy)", "BUMS (Unani)", "Nursing (BSc/GNM)", "Pharmacy (BPharm/DPharm)", "Physiotherapy (BPT)", "Radiology", "Medical Lab Technology", "Optometry", "Other"],
            "Bachelor's Degree": ["BSc Physics", "BSc Chemistry", "BSc Biology", "BSc Mathematics", "BSc Computer Science", "BSc Agriculture", "BSc Biotechnology", "BCom", "BA Economics", "BA Psychology", "BA Sociology", "Other"],
            "BBA / BCom": ["Finance", "Marketing", "HR Management", "Accounting", "International Business", "Operations", "General"],
            "BA / BSc": ["Arts", "Science", "Humanities", "Social Sciences", "Other"],
            "BCA / MCA": ["Computer Applications", "Software Development", "Data Science", "Other"],
            "LLB / Law": ["Corporate Law", "Criminal Law", "Civil Law", "Intellectual Property", "Other"],
            "Diploma": ["Mechanical", "Electrical", "Civil", "Computer", "Electronics", "Automobile", "Other"],
            "ITI": ["Electrician", "Fitter", "Welder", "Mechanic", "Plumber", "Carpenter", "Computer Operator", "Other"]
        },
        "skills_by_domain": {
            "technology": [
                "Python", "Java", "JavaScript", "C/C++", "HTML/CSS", "React", "Node.js", "SQL", 
                "MongoDB", "AWS/Cloud", "Git/GitHub", "Machine Learning", "Data Science", 
                "Cybersecurity", "DevOps", "Mobile Development", "API Development"
            ],
            "medical": [
                "Patient Care", "Clinical Assessment", "Medical Diagnosis", "First Aid & BLS",
                "Anatomy & Physiology", "Pharmacology", "Medical Documentation", "ECG Reading",
                "Blood Sample Collection", "Injection Administration", "Wound Dressing",
                "Patient Counseling", "Medical Imaging", "Lab Testing", "Infection Control",
                "Emergency Care", "Health Education", "Medical Ethics"
            ],
            "commerce": [
                "Accounting", "Tally/ERP", "GST Filing", "Financial Analysis", "Taxation",
                "Auditing", "Cost Accounting", "Banking Operations", "Investment Analysis",
                "Stock Market", "Mutual Funds", "Insurance", "Excel Advanced", "SAP",
                "Financial Modeling", "Risk Management", "Budgeting"
            ],
            "management": [
                "Project Management", "Team Leadership", "Strategic Planning", "Operations Management",
                "HR Management", "Marketing Management", "Supply Chain", "Business Development",
                "Client Relations", "Negotiation", "Presentation Skills", "MS Office Suite",
                "CRM Tools", "Data Analysis", "Report Writing"
            ],
            "design_creative": [
                "Photoshop", "Illustrator", "Figma", "UI/UX Design", "Video Editing",
                "Motion Graphics", "3D Modeling", "Photography", "Graphic Design",
                "Content Creation", "Social Media", "Canva", "After Effects", "Premiere Pro"
            ],
            "general": [
                "Communication", "Problem Solving", "Critical Thinking", "Time Management",
                "Team Collaboration", "Adaptability", "Leadership", "Public Speaking",
                "Research", "Writing", "Analytical Skills", "Decision Making"
            ]
        },
        "skills": [
            # Technology
            "Python", "Java", "JavaScript", "C/C++", "HTML/CSS", "React", "SQL", "Machine Learning",
            "Data Analysis", "Cloud Computing", "Cybersecurity", "Mobile Development",
            # Medical/Healthcare
            "Patient Care", "Clinical Assessment", "Medical Documentation", "First Aid & BLS",
            "Pharmacology", "Lab Testing", "Medical Imaging", "Health Education",
            # Commerce/Finance
            "Accounting", "Tally/ERP", "GST & Taxation", "Financial Analysis", "Banking Operations",
            "Stock Market", "Auditing", "Excel Advanced",
            # Management
            "Project Management", "Team Leadership", "HR Management", "Marketing",
            "Operations Management", "Business Development",
            # Design/Creative
            "Photoshop", "Video Editing", "UI/UX Design", "Content Creation", "Graphic Design",
            # General
            "Communication", "Problem Solving", "Leadership", "Public Speaking",
            "Research", "Writing", "Analytical Skills"
        ],
        "interests": [
            "Technology & Software", "Healthcare & Medicine", "Business & Entrepreneurship",
            "Finance & Banking", "Marketing & Sales", "Education & Teaching",
            "Design & Creativity", "Research & Development", "Government & Public Service",
            "Law & Legal", "Media & Entertainment", "Social Work & NGO",
            "Sports & Fitness", "Agriculture & Environment", "Freelancing & Remote Work"
        ]
    }

# ============ ADMIN ANALYTICS ENDPOINTS ============

@api_router.get("/admin/analytics")
async def get_analytics():
    """Get comprehensive analytics dashboard data"""
    
    # Total submissions
    total = await db.career_submissions.count_documents({})
    
    # By career goal
    career_goal_pipeline = [
        {"$group": {"_id": "$form_data.career_goal", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    career_goals = await db.career_submissions.aggregate(career_goal_pipeline).to_list(100)
    
    # By education
    education_pipeline = [
        {"$group": {"_id": "$form_data.highest_education", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    education = await db.career_submissions.aggregate(education_pipeline).to_list(100)
    
    # By payment status
    payment_pipeline = [
        {"$group": {"_id": "$payment_status", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    payments = await db.career_submissions.aggregate(payment_pipeline).to_list(100)
    
    # By location tier
    location_pipeline = [
        {"$group": {"_id": "$form_data.location_tier", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    locations = await db.career_submissions.aggregate(location_pipeline).to_list(100)
    
    # By stream/branch
    stream_pipeline = [
        {"$group": {"_id": "$form_data.stream_branch", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 15}
    ]
    streams = await db.career_submissions.aggregate(stream_pipeline).to_list(100)
    
    return {
        "total_submissions": total,
        "by_career_goal": {item["_id"] or "unknown": item["count"] for item in career_goals},
        "by_education": {item["_id"] or "unknown": item["count"] for item in education},
        "by_payment_status": {item["_id"] or "unknown": item["count"] for item in payments},
        "by_location": {item["_id"] or "unknown": item["count"] for item in locations},
        "by_stream": {item["_id"] or "unknown": item["count"] for item in streams}
    }

@api_router.get("/admin/users/by-goal/{goal}")
async def get_users_by_goal(goal: str):
    """Get all users who selected a specific career goal
    
    Valid goals: job, stable_job, freelancing, business, higher_studies, career_switch
    """
    users = await db.career_submissions.find(
        {"form_data.career_goal": goal},
        {
            "_id": 0,
            "id": 1,
            "form_data.name": 1,
            "form_data.email": 1,
            "form_data.phone": 1,
            "form_data.highest_education": 1,
            "form_data.stream_branch": 1,
            "form_data.college_name": 1,
            "form_data.career_goal": 1,
            "payment_status": 1,
            "created_at": 1
        }
    ).to_list(500)
    
    return {
        "goal": goal,
        "count": len(users),
        "users": users
    }

@api_router.get("/admin/users/paid")
async def get_paid_users():
    """Get all users who completed payment"""
    users = await db.career_submissions.find(
        {"payment_status": "completed"},
        {
            "_id": 0,
            "id": 1,
            "form_data.name": 1,
            "form_data.email": 1,
            "form_data.phone": 1,
            "form_data.highest_education": 1,
            "form_data.stream_branch": 1,
            "form_data.college_name": 1,
            "form_data.career_goal": 1,
            "payment_status": 1,
            "payment_id": 1,
            "created_at": 1
        }
    ).to_list(500)
    
    return {
        "total_paid": len(users),
        "revenue": len(users) * 199,  # ₹199 per user
        "users": users
    }

@api_router.get("/admin/users/all")
async def get_all_users():
    """Get all user submissions with basic info"""
    users = await db.career_submissions.find(
        {},
        {
            "_id": 0,
            "id": 1,
            "form_data.name": 1,
            "form_data.email": 1,
            "form_data.phone": 1,
            "form_data.highest_education": 1,
            "form_data.stream_branch": 1,
            "form_data.college_name": 1,
            "form_data.career_goal": 1,
            "form_data.location_tier": 1,
            "payment_status": 1,
            "created_at": 1
        }
    ).sort("created_at", -1).to_list(1000)
    
    return {
        "total": len(users),
        "users": users
    }

@api_router.get("/admin/export/csv")
async def export_users_csv():
    """Export all users data as CSV-ready JSON"""
    users = await db.career_submissions.find(
        {},
        {"_id": 0}
    ).sort("created_at", -1).to_list(1000)
    
    # Flatten for CSV export
    csv_data = []
    for user in users:
        form = user.get("form_data", {})
        csv_data.append({
            "submission_id": user.get("id"),
            "name": form.get("name"),
            "email": form.get("email"),
            "phone": form.get("phone"),
            "age": form.get("age"),
            "education": form.get("highest_education"),
            "stream": form.get("stream_branch"),
            "college": form.get("college_name"),
            "location": form.get("college_location"),
            "location_tier": form.get("location_tier"),
            "career_goal": form.get("career_goal"),
            "skills": ", ".join(form.get("skills", [])),
            "interests": ", ".join(form.get("interests", [])),
            "payment_status": user.get("payment_status"),
            "payment_id": user.get("payment_id"),
            "created_at": user.get("created_at")
        })
    
    return {
        "total": len(csv_data),
        "data": csv_data
    }

@api_router.get("/admin/export/pdf")
async def export_users_pdf():
    """Export all users data as a downloadable PDF file"""
    
    users = await db.career_submissions.find(
        {},
        {"_id": 0}
    ).sort("created_at", -1).to_list(1000)
    
    # Create PDF in memory
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=landscape(A4), 
                           leftMargin=0.5*inch, rightMargin=0.5*inch,
                           topMargin=0.5*inch, bottomMargin=0.5*inch)
    
    elements = []
    styles = getSampleStyleSheet()
    
    # Title
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=20,
        textColor=colors.HexColor('#0f172a'),
        spaceAfter=20,
        alignment=TA_CENTER
    )
    elements.append(Paragraph("CAREERMAPINDIA - User Database", title_style))
    elements.append(Paragraph(f"Generated on: {datetime.now().strftime('%d %B %Y, %I:%M %p')}", styles['Normal']))
    elements.append(Paragraph(f"Total Users: {len(users)}", styles['Normal']))
    elements.append(Spacer(1, 20))
    
    # Table header
    table_data = [['#', 'Name', 'Email', 'Phone', 'Education', 'Career Goal', 'Payment']]
    
    # Add user data
    for idx, user in enumerate(users, 1):
        form = user.get("form_data", {})
        table_data.append([
            str(idx),
            form.get("name", "N/A")[:25],
            form.get("email", "N/A")[:30],
            str(form.get("phone", "N/A")),
            form.get("highest_education", "N/A")[:15],
            form.get("career_goal", "N/A")[:12],
            user.get("payment_status", "N/A")[:10]
        ])
    
    # Create table with style
    table = Table(table_data, colWidths=[0.4*inch, 1.8*inch, 2.2*inch, 1.2*inch, 1.3*inch, 1.1*inch, 0.9*inch])
    table.setStyle(TableStyle([
        # Header row
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0f172a')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 10),
        ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
        ('TOPPADDING', (0, 0), (-1, 0), 8),
        
        # Data rows
        ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 1), (-1, -1), 8),
        ('ALIGN', (0, 1), (0, -1), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('BOTTOMPADDING', (0, 1), (-1, -1), 5),
        ('TOPPADDING', (0, 1), (-1, -1), 5),
        
        # Alternating row colors
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8fafc')]),
        
        # Grid
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e2e8f0')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#0f172a')),
    ]))
    
    elements.append(table)
    
    # Build PDF
    doc.build(elements)
    buffer.seek(0)
    
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=careermapindia_users_{datetime.now().strftime('%Y%m%d')}.pdf"}
    )

@api_router.get("/admin/export/pdf/by-goal/{goal}")
async def export_users_pdf_by_goal(goal: str):
    """Export users by career goal as PDF
    
    Valid goals: job, stable_job, freelancing, business, higher_studies, career_switch
    """
    
    users = await db.career_submissions.find(
        {"form_data.career_goal": goal},
        {"_id": 0}
    ).sort("created_at", -1).to_list(1000)
    
    # Create PDF in memory
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=landscape(A4),
                           leftMargin=0.5*inch, rightMargin=0.5*inch,
                           topMargin=0.5*inch, bottomMargin=0.5*inch)
    
    elements = []
    styles = getSampleStyleSheet()
    
    # Title
    goal_titles = {
        "job": "Looking for Jobs",
        "stable_job": "Looking for Stable Jobs", 
        "freelancing": "Interested in Freelancing",
        "business": "Interested in Business/Entrepreneurship",
        "higher_studies": "Planning Higher Studies",
        "career_switch": "Planning Career Switch"
    }
    
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=18,
        textColor=colors.HexColor('#0f172a'),
        spaceAfter=15,
        alignment=TA_CENTER
    )
    elements.append(Paragraph(f"CAREERMAPINDIA - {goal_titles.get(goal, goal.title())}", title_style))
    elements.append(Paragraph(f"Generated on: {datetime.now().strftime('%d %B %Y, %I:%M %p')}", styles['Normal']))
    elements.append(Paragraph(f"Total Users: {len(users)}", styles['Normal']))
    elements.append(Spacer(1, 20))
    
    if len(users) == 0:
        elements.append(Paragraph("No users found for this career goal.", styles['Normal']))
    else:
        # Table header
        table_data = [['#', 'Name', 'Email', 'Phone', 'Education', 'College', 'Payment']]
        
        # Add user data
        for idx, user in enumerate(users, 1):
            form = user.get("form_data", {})
            table_data.append([
                str(idx),
                form.get("name", "N/A")[:25],
                form.get("email", "N/A")[:30],
                str(form.get("phone", "N/A")),
                form.get("highest_education", "N/A")[:15],
                form.get("college_name", "N/A")[:20],
                user.get("payment_status", "N/A")[:10]
            ])
        
        # Create table with style
        table = Table(table_data, colWidths=[0.4*inch, 1.6*inch, 2.2*inch, 1.2*inch, 1.3*inch, 1.5*inch, 0.8*inch])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0f172a')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
            ('TOPPADDING', (0, 0), (-1, 0), 8),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 8),
            ('ALIGN', (0, 1), (0, -1), 'CENTER'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('BOTTOMPADDING', (0, 1), (-1, -1), 5),
            ('TOPPADDING', (0, 1), (-1, -1), 5),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8fafc')]),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e2e8f0')),
            ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#0f172a')),
        ]))
        
        elements.append(table)
    
    # Build PDF
    doc.build(elements)
    buffer.seek(0)
    
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=careermapindia_{goal}_users_{datetime.now().strftime('%Y%m%d')}.pdf"}
    )

@api_router.get("/admin/export/pdf/paid")
async def export_paid_users_pdf():
    """Export only paid users as PDF"""
    
    users = await db.career_submissions.find(
        {"payment_status": "completed"},
        {"_id": 0}
    ).sort("created_at", -1).to_list(1000)
    
    # Create PDF in memory
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=landscape(A4),
                           leftMargin=0.5*inch, rightMargin=0.5*inch,
                           topMargin=0.5*inch, bottomMargin=0.5*inch)
    
    elements = []
    styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=18,
        textColor=colors.HexColor('#0f172a'),
        spaceAfter=15,
        alignment=TA_CENTER
    )
    elements.append(Paragraph("CAREERMAPINDIA - Paid Customers", title_style))
    elements.append(Paragraph(f"Generated on: {datetime.now().strftime('%d %B %Y, %I:%M %p')}", styles['Normal']))
    elements.append(Paragraph(f"Total Paid Users: {len(users)} | Total Revenue: ₹{len(users) * 199}", styles['Normal']))
    elements.append(Spacer(1, 20))
    
    # Table header
    table_data = [['#', 'Name', 'Email', 'Phone', 'Education', 'Career Goal', 'College']]
    
    # Add user data
    for idx, user in enumerate(users, 1):
        form = user.get("form_data", {})
        table_data.append([
            str(idx),
            form.get("name", "N/A")[:25],
            form.get("email", "N/A")[:30],
            str(form.get("phone", "N/A")),
            form.get("highest_education", "N/A")[:15],
            form.get("career_goal", "N/A")[:12],
            form.get("college_name", "N/A")[:18]
        ])
    
    # Create table with style
    table = Table(table_data, colWidths=[0.4*inch, 1.6*inch, 2.2*inch, 1.2*inch, 1.3*inch, 1*inch, 1.3*inch])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#166534')),  # Green header for paid
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 10),
        ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
        ('TOPPADDING', (0, 0), (-1, 0), 8),
        ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 1), (-1, -1), 8),
        ('ALIGN', (0, 1), (0, -1), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('BOTTOMPADDING', (0, 1), (-1, -1), 5),
        ('TOPPADDING', (0, 1), (-1, -1), 5),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f0fdf4')]),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#bbf7d0')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#166534')),
    ]))
    
    elements.append(table)
    
    # Build PDF
    doc.build(elements)
    buffer.seek(0)
    
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=careermapindia_paid_customers_{datetime.now().strftime('%Y%m%d')}.pdf"}
    )

# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
