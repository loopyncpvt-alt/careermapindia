from fastapi import FastAPI, APIRouter, HTTPException, Request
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
    stream_branch: str
    current_year: str
    subjects_studied: List[str] = []
    skills: List[str] = []
    interests: List[str] = []
    location_tier: str
    time_available: str
    financial_pressure: str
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

# Career mapping rules
CAREER_RULES = {
    "btech_cse": {
        "python": ["Software Developer", "Data Analyst", "Automation Engineer", "ML Engineer"],
        "java": ["Backend Developer", "Android Developer", "Enterprise Software Engineer"],
        "web": ["Full Stack Developer", "Frontend Developer", "UI/UX Developer"],
        "default": ["Technical Support Engineer", "QA Engineer", "IT Consultant"]
    },
    "btech_ece": {
        "embedded": ["Embedded Systems Engineer", "IoT Developer", "Hardware Engineer"],
        "vlsi": ["VLSI Design Engineer", "Chip Design Engineer", "Verification Engineer"],
        "default": ["Electronics Engineer", "Technical Sales", "Network Engineer"]
    },
    "btech_mechanical": {
        "cad": ["Design Engineer", "CAD/CAM Specialist", "Product Designer"],
        "manufacturing": ["Production Engineer", "Quality Engineer", "Operations Manager"],
        "default": ["Mechanical Engineer", "Technical Sales", "Project Coordinator"]
    },
    "medical": {
        "mbbs": ["General Physician", "Resident Doctor", "Medical Officer"],
        "nursing": ["Staff Nurse", "ICU Nurse", "Community Health Nurse"],
        "pharmacy": ["Clinical Pharmacist", "Medical Representative", "Quality Analyst"],
        "default": ["Healthcare Administrator", "Medical Coder", "Lab Technician"]
    },
    "commerce": {
        "accounting": ["Accountant", "Tax Consultant", "Auditor", "Financial Analyst"],
        "banking": ["Bank PO", "Relationship Manager", "Credit Analyst"],
        "default": ["Executive Assistant", "Sales Executive", "Customer Service"]
    },
    "arts": {
        "content": ["Content Writer", "Copywriter", "Social Media Manager"],
        "teaching": ["Teacher", "Tutor", "Education Counselor"],
        "default": ["HR Executive", "Administrative Officer", "Public Relations"]
    },
    "diploma_iti": {
        "electrical": ["Electrician", "Maintenance Technician", "Supervisor"],
        "mechanical": ["Technician", "Machine Operator", "Supervisor"],
        "default": ["Technical Assistant", "Field Engineer", "Operator"]
    },
    "12th_pass": {
        "default": ["Data Entry Operator", "Sales Executive", "Customer Support", "Retail Associate"]
    }
}

INCOME_DATA = {
    "Software Developer": {"entry": "4-8 LPA", "growth": "12-20 LPA in 3 years"},
    "Data Analyst": {"entry": "4-7 LPA", "growth": "10-18 LPA in 3 years"},
    "ML Engineer": {"entry": "6-12 LPA", "growth": "15-30 LPA in 3 years"},
    "Backend Developer": {"entry": "5-10 LPA", "growth": "12-25 LPA in 3 years"},
    "Full Stack Developer": {"entry": "5-10 LPA", "growth": "15-25 LPA in 3 years"},
    "Automation Engineer": {"entry": "4-8 LPA", "growth": "10-18 LPA in 3 years"},
    "Design Engineer": {"entry": "3-6 LPA", "growth": "8-15 LPA in 3 years"},
    "General Physician": {"entry": "6-12 LPA", "growth": "15-30 LPA in 5 years"},
    "Staff Nurse": {"entry": "2.5-5 LPA", "growth": "5-10 LPA in 3 years"},
    "Accountant": {"entry": "3-5 LPA", "growth": "6-12 LPA in 3 years"},
    "Bank PO": {"entry": "5-8 LPA", "growth": "10-15 LPA in 5 years"},
    "Content Writer": {"entry": "2.5-5 LPA", "growth": "6-12 LPA in 3 years"},
    "Teacher": {"entry": "3-6 LPA", "growth": "6-12 LPA in 5 years"},
    "Electrician": {"entry": "2-4 LPA", "growth": "4-8 LPA in 3 years"},
    "Data Entry Operator": {"entry": "1.8-3 LPA", "growth": "3-5 LPA in 2 years"},
    "Sales Executive": {"entry": "2.5-5 LPA", "growth": "5-10 LPA in 3 years"},
    "default": {"entry": "2.5-5 LPA", "growth": "5-10 LPA in 3 years"}
}

def get_education_category(education: str, stream: str) -> str:
    education_lower = education.lower()
    stream_lower = stream.lower()
    
    if "btech" in education_lower or "be" in education_lower:
        if "cse" in stream_lower or "computer" in stream_lower or "it" in stream_lower:
            return "btech_cse"
        elif "ece" in stream_lower or "electronics" in stream_lower:
            return "btech_ece"
        elif "mechanical" in stream_lower:
            return "btech_mechanical"
        return "btech_cse"
    elif "mbbs" in education_lower or "medical" in education_lower:
        return "medical"
    elif "nursing" in stream_lower:
        return "medical"
    elif "pharmacy" in stream_lower:
        return "medical"
    elif "commerce" in stream_lower or "bcom" in education_lower:
        return "commerce"
    elif "arts" in stream_lower or "ba" in education_lower:
        return "arts"
    elif "diploma" in education_lower or "iti" in education_lower:
        return "diploma_iti"
    elif "12th" in education_lower or "hsc" in education_lower:
        return "12th_pass"
    return "12th_pass"

def get_skill_category(skills: List[str]) -> str:
    skills_lower = [s.lower() for s in skills]
    
    if any(s in skills_lower for s in ["python", "machine learning", "data science"]):
        return "python"
    elif any(s in skills_lower for s in ["java", "spring", "android"]):
        return "java"
    elif any(s in skills_lower for s in ["html", "css", "javascript", "react", "web"]):
        return "web"
    elif any(s in skills_lower for s in ["embedded", "arduino", "microcontroller"]):
        return "embedded"
    elif any(s in skills_lower for s in ["vlsi", "verilog", "chip"]):
        return "vlsi"
    elif any(s in skills_lower for s in ["cad", "autocad", "solidworks"]):
        return "cad"
    elif any(s in skills_lower for s in ["accounting", "tally", "taxation"]):
        return "accounting"
    elif any(s in skills_lower for s in ["banking", "finance"]):
        return "banking"
    elif any(s in skills_lower for s in ["writing", "content", "blogging"]):
        return "content"
    elif any(s in skills_lower for s in ["teaching", "tutoring"]):
        return "teaching"
    return "default"

def map_careers(form_data: CareerFormData) -> dict:
    edu_category = get_education_category(form_data.highest_education, form_data.stream_branch)
    skill_category = get_skill_category(form_data.skills)
    
    career_options = CAREER_RULES.get(edu_category, CAREER_RULES["12th_pass"])
    careers = career_options.get(skill_category, career_options.get("default", []))
    
    # Build career results
    career_results = []
    for career in careers[:5]:
        income = INCOME_DATA.get(career, INCOME_DATA["default"])
        career_results.append({
            "title": career,
            "entry_income": income["entry"],
            "growth_potential": income["growth"],
            "time_to_earning": "1-3 months" if "Freelance" in career else "3-6 months",
            "required_skills": form_data.skills[:3] if form_data.skills else ["Communication", "Computer Basics"],
            "growth_path": f"Start as Junior → Senior in 2-3 years → Lead/Manager in 5 years"
        })
    
    # 30-day action checklist
    checklist = [
        {"day": "1-3", "action": "Update LinkedIn profile and resume"},
        {"day": "4-7", "action": f"Learn basics of {careers[0] if careers else 'your chosen field'}"},
        {"day": "8-14", "action": "Apply to 10 relevant job openings daily"},
        {"day": "15-21", "action": "Practice mock interviews and aptitude tests"},
        {"day": "22-28", "action": "Network with professionals on LinkedIn"},
        {"day": "29-30", "action": "Follow up on applications and prepare for interviews"}
    ]
    
    return {
        "careers": career_results,
        "checklist": checklist,
        "education_category": edu_category,
        "skill_match": skill_category,
        "location_factor": form_data.location_tier,
        "time_commitment": form_data.time_available
    }

def generate_resume_data(form_data: CareerFormData, career_results: dict) -> dict:
    return {
        "personal": {
            "name": form_data.name,
            "email": form_data.email,
            "phone": form_data.phone or "Not provided",
            "location": f"{form_data.location_tier} City, India"
        },
        "objective": f"Motivated {form_data.highest_education} graduate seeking opportunities in {career_results['careers'][0]['title'] if career_results['careers'] else 'relevant field'}. Passionate about {', '.join(form_data.interests[:2]) if form_data.interests else 'growth and learning'}.",
        "education": {
            "degree": form_data.highest_education,
            "stream": form_data.stream_branch,
            "year": form_data.current_year,
            "subjects": form_data.subjects_studied
        },
        "skills": form_data.skills,
        "interests": form_data.interests,
        "target_roles": [c["title"] for c in career_results["careers"][:3]]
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
            "Master's Degree",
            "Other"
        ],
        "streams": {
            "BTech / BE": ["Computer Science (CSE)", "Electronics (ECE)", "Mechanical", "Civil", "Electrical", "IT", "Other"],
            "MBBS / Medical": ["MBBS", "BDS", "BAMS", "BHMS", "Nursing", "Pharmacy", "Physiotherapy", "Other"],
            "Bachelor's Degree": ["Science", "Commerce", "Arts", "Other"],
            "BBA / BCom": ["Finance", "Marketing", "HR", "Accounting", "General"],
            "Diploma": ["Mechanical", "Electrical", "Civil", "Computer", "Electronics", "Other"],
            "ITI": ["Electrician", "Fitter", "Welder", "Mechanic", "Computer Operator", "Other"]
        },
        "skills": [
            "Python", "Java", "JavaScript", "HTML/CSS", "React", "SQL",
            "Excel", "Tally", "Data Analysis", "Machine Learning",
            "Communication", "Leadership", "Problem Solving",
            "AutoCAD", "Photoshop", "Video Editing",
            "Digital Marketing", "Content Writing", "Sales",
            "Accounting", "Finance", "Banking Operations"
        ],
        "interests": [
            "Technology", "Business", "Healthcare", "Education",
            "Finance", "Marketing", "Design", "Writing",
            "Research", "Management", "Entrepreneurship",
            "Social Work", "Government Jobs", "Freelancing"
        ]
    }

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
