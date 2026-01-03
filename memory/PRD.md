# CAREERMAPINDIA - Product Requirements Document

## Project Overview
**Name:** CAREERMAPINDIA  
**Tagline:** From Education to Earning — Clear Career Paths for India  
**Price:** ₹199 per career plan + resume  
**Tech Stack:** React + FastAPI + MongoDB  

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
2. **Multi-step Career Form** - 4-step form with progress indicator
3. **Career Mapping Engine** - Rule-based + AI-powered career suggestions
4. **Resume Generation** - Skill-focused, ATS-friendly resumes
5. **Payment Integration** - Razorpay ₹199 checkout (test mode)
6. **Results Dashboard** - Career paths, income estimates, 30-day checklist, PDF downloads

### Non-Functional Requirements
- Mobile-friendly responsive design
- Fast loading times
- SEO-optimized structure
- Parent-trust friendly design

## What's Been Implemented (Dec 2025)

### Backend APIs (/app/backend/server.py)
- [x] `GET /api/` - Health check
- [x] `POST /api/career/submit` - Submit career form and get mapping
- [x] `GET /api/career/submission/{id}` - Get submission by ID
- [x] `GET /api/options/education` - Get education/skills/interests options
- [x] `POST /api/payment/create-order` - Create Razorpay order
- [x] `POST /api/payment/verify` - Verify payment
- [x] `POST /api/payment/mock-success` - Mock payment for demo

### Frontend Pages
- [x] Landing Page (`/`) - Complete with all sections
- [x] Career Form Page (`/career-form`) - 4-step multi-step form
- [x] Payment Page (`/payment/:id`) - With skip payment demo option
- [x] Results Page (`/results/:id`) - Career paths, checklist, resume, PDF downloads

### Integrations
- [x] OpenAI GPT (via Emergent LLM Key) - AI-powered career suggestions
- [x] Razorpay (Test Mode) - Payment integration with mock option
- [x] jsPDF - Client-side PDF generation for career plan and resume

### Design
- [x] Light professional theme (Indian Modernism palette)
- [x] Outfit + Plus Jakarta Sans fonts
- [x] Navy (#0f172a) + Marigold (#f59e0b) color scheme
- [x] Mobile responsive design
- [x] Framer Motion animations

## Test Results
- Backend: 100% pass
- Frontend: 95% pass  
- Integration: 100% pass
- Overall: 98% success rate

## Prioritized Backlog

### P0 (Critical) - Completed
- [x] Core user flow (form → payment → results)
- [x] Career mapping engine
- [x] PDF generation

### P1 (Important) - Future
- [ ] Real Razorpay production keys integration
- [ ] Email delivery of PDFs
- [ ] User accounts and saved results
- [ ] More career rules for different education paths

### P2 (Nice-to-have)
- [ ] Share results on social media
- [ ] Admin dashboard for analytics
- [ ] Multiple language support (Hindi)
- [ ] Course recommendations integration

## Next Tasks
1. Integrate production Razorpay keys when ready
2. Add email delivery of career plan and resume PDFs
3. Expand career rules database for more education categories
4. Add testimonials section with real user feedback
5. Implement Google Analytics tracking
