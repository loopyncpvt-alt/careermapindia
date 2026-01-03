# CAREERMAPINDIA - Product Requirements Document

## Project Overview
**Name:** CAREERMAPINDIA  
**Tagline:** From Education to Earning — Clear Career Paths for India  
**Price:** ₹199 per career plan + resume  
**Tech Stack:** React + FastAPI + MongoDB  
**Status:** Production Ready

## Target Users
- After 12th students
- Degree students  
- BTech / BE (all branches)
- Medical & allied students
- Diploma / ITI students
- Dropouts / gap-year students
- Early career professionals (0-3 years)

## Core Requirements

### Functional Requirements
1. **Landing Page** - Hero section, target audience, how it works, pricing
2. **Multi-step Career Form** - 4-step form with progress indicator + college info
3. **Career Mapping Engine** - Rule-based + AI-powered career suggestions (8 careers max)
4. **Resume Generation** - Professional resume with college details, projects, achievements
5. **Payment Integration** - Razorpay ₹199 checkout (production-ready)
6. **Results Dashboard** - Career paths, income estimates, 30-day checklist, PDF downloads

### Non-Functional Requirements
- Mobile-friendly responsive design
- Fast loading times
- SEO-optimized structure
- Parent-trust friendly design

## What's Been Implemented (Jan 2025)

### Backend APIs (/app/backend/server.py)
- [x] `GET /api/` - Health check
- [x] `POST /api/career/submit` - Submit career form with college info
- [x] `GET /api/career/submission/{id}` - Get submission by ID
- [x] `GET /api/options/education` - Get education/skills/interests options
- [x] `POST /api/payment/create-order` - Create Razorpay order (₹199)
- [x] `POST /api/payment/verify` - Verify Razorpay payment
- [x] `POST /api/payment/mock-success` - Mock payment for testing

### Form Fields (CareerFormData)
- Personal: name, email, phone, age
- Education: highest_education, stream_branch, college_name, college_location, current_year, passing_year, subjects_studied
- Skills & Interests: skills[], interests[]
- Preferences: location_tier, time_available, financial_pressure, career_goal

### Enhanced Career Mapping Engine
- **CAREER_DATABASE**: 30+ comprehensive career definitions
- **SKILL_CAREER_MAP**: Maps 22 skills to relevant careers
- **INTEREST_CAREER_MAP**: Maps 14 interests to career options
- **EDUCATION_CAREER_MAP**: Maps education categories to suitable careers
- **Scoring Algorithm**: Education (3x) + Skills (2x) + Interests (1x)

### PDF Generation (Client-side jsPDF)
**5-Page Career Plan PDF:**
- Page 1: Cover & Executive Summary with Profile
- Page 2-3: 8 Career Paths with salaries, growth, descriptions
- Page 4: 30-Day Action Plan with daily tasks
- Page 5: Industry Salary Benchmarks, Top Companies, Resources

**Professional Resume PDF:**
- Left accent bar modern design
- Professional Summary with college name
- Education section with college & location
- Categorized Skills (Technical, Soft, Tools)
- Projects & Achievements
- Career Objective
- Target Roles (5 roles)
- Personal Details with declaration

### Integrations
- [x] OpenAI GPT (via Emergent LLM Key) - AI career suggestions
- [x] Razorpay (Test Keys) - ₹199 payment checkout
- [x] jsPDF - Client-side PDF generation

### Design
- Light professional theme (Navy + Marigold)
- Outfit + Plus Jakarta Sans fonts
- Mobile responsive
- Framer Motion animations

## Test Results (Latest)
- Backend: 100% pass (7/7 tests)
- Frontend: 95% pass
- Overall: Production Ready

## API Keys Required for Production
1. **Razorpay Production Keys** - Replace in /app/backend/.env
   - RAZORPAY_KEY_ID=rzp_live_xxxxx
   - RAZORPAY_KEY_SECRET=xxxxx

## Next Tasks
1. Add production Razorpay keys
2. Set up email delivery of PDFs (optional)
3. Add Google Analytics tracking
4. Set up custom domain

## Deployment Checklist
- [x] Backend APIs working
- [x] Frontend pages functional
- [x] PDF generation working
- [x] College info integrated
- [x] Payment flow ready (needs production keys)
- [ ] Production Razorpay keys
- [ ] Custom domain setup
