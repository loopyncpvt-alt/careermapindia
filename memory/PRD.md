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
- Medical & allied students (MBBS, Nursing, Pharmacy, Physiotherapy, etc.)
- Commerce & Finance students (BCom, BBA, CA)
- Arts & Humanities students
- Diploma / ITI students
- Dropouts / gap-year students
- Early career professionals (0-3 years)

## Core Requirements

### Functional Requirements
1. **Landing Page** - Hero section, target audience, how it works, pricing
2. **Multi-step Career Form** - 4-step form with progress indicator + college info
3. **Career Mapping Engine** - Rule-based + AI-powered career suggestions (8 careers max)
4. **Resume Generation** - Professional resume with college details, projects, achievements
5. **Payment Integration** - Razorpay ₹199 checkout with UPI, GPay, PhonePe, QR Code options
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

### Domain-Specific Career Mapping Engine
- **CAREER_DATABASE**: 45+ comprehensive career definitions including healthcare, engineering, commerce
- **SKILL_CAREER_MAP**: Maps 50+ skills to relevant careers
- **INTEREST_CAREER_MAP**: Maps 14 interests to career options
- **EDUCATION_CAREER_MAP**: Maps education categories to suitable careers
- **Scoring Algorithm**: Education (3x) + Skills (2x) + Interests (1x) + Career Goal (2x)

**Domain Categories Supported:**
- Medical/Healthcare: mbbs, bds, nursing, pharmacy, physiotherapy, lab_tech, radiology, ayurveda, homeopathy, optometry, nutrition
- Engineering/Tech: btech_cse, btech_ece, btech_mechanical, btech_civil, btech_electrical, bca_mca
- Commerce/Finance: commerce, bba
- Arts/Humanities: arts

**Career Goal-Specific Content:**
- **Job/Stable Job**: Domain-specific (Medical → hospitals, Engineering → tech companies, Commerce → banks/Big 4)
- **Freelancing**: Upwork, Fiverr, Toptal, portfolio building, hourly rates, client communication
- **Business/Entrepreneurship**: MVP, Business Model Canvas, GST registration, incubators (NSRCEL, T-Hub), funding
- **Higher Studies**: Entrance exams (CAT, GATE, GRE, NEET-PG), IIMs, scholarships, SOP preparation
- **Career Switch**: Transferable skills, bootcamps, transition-friendly employers, upskilling resources

### PDF Generation (Client-side jsPDF) - DOMAIN SPECIFIC
**5-Page Career Plan PDF:**
- Page 1: Cover & Executive Summary with Profile
- Page 2-3: 8 Career Paths with salaries, growth, descriptions
- Page 4: 30-Day Action Plan (domain-specific tasks)
- Page 5: Industry Salary Benchmarks, Top Companies, Resources (domain-specific)

**Domain-Specific Content Examples:**
- Medical Students: Healthcare salaries (MBBS Doctor, Specialist MD/MS), Hospitals (AIIMS, Apollo, Fortis), Medical job portals (Practo, NaukriHealth)
- Engineering Students: Tech salaries (Software Developer, Data Scientist), Tech companies (Google, TCS), Coding platforms (LeetCode, HackerRank)
- Commerce Students: Finance salaries (CA, Financial Analyst), Banks & Big 4 (HDFC, Deloitte), Certifications (CA, CFA)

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
- [x] Razorpay (Test Keys) - ₹199 payment checkout with UPI/GPay/PhonePe/QR
- [x] jsPDF - Client-side PDF generation

### Design
- Light professional theme (Navy + Marigold)
- Outfit + Plus Jakarta Sans fonts
- Mobile responsive
- Framer Motion animations

## Test Results (Jan 4, 2025)
- Backend: 100% pass (20/20 tests)
- Frontend: 100% pass (all flows working)
- Domain-specific content verified for all education categories
- Career goal-specific content verified for all 5 goal types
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
- [x] PDF generation working (domain-specific)
- [x] College info integrated
- [x] Payment flow ready (needs production keys)
- [x] Domain-specific content for all education categories
- [ ] Production Razorpay keys
- [ ] Custom domain setup
