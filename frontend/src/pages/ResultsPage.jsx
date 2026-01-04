import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import jsPDF from "jspdf";
import { 
  Download, 
  Briefcase, 
  IndianRupee, 
  Clock, 
  TrendingUp,
  CheckCircle2,
  FileText,
  Sparkles,
  Share2,
  Home,
  GraduationCap,
  MapPin,
  Mail,
  Phone
} from "lucide-react";
import { motion } from "framer-motion";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Domain-specific content for PDF generation - considers both education AND career goal
const getDomainSpecificContent = (educationCategory, careerGoal = 'job') => {
  const medicalCategories = ['mbbs', 'bds', 'nursing', 'pharmacy', 'physiotherapy', 'lab_tech', 'radiology', 'ayurveda', 'homeopathy', 'optometry', 'nutrition', 'medical'];
  const commerceCategories = ['commerce', 'bba'];
  const engineeringCategories = ['btech_cse', 'btech_ece', 'btech_mechanical', 'btech_civil', 'btech_electrical', 'bca_mca'];
  const artsCategories = ['arts'];

  // Career Goal specific content (overrides domain for specific goals)
  if (careerGoal === 'freelancing') {
    return {
      salaryTitle: 'FREELANCING INCOME BENCHMARKS - INDIA 2025',
      salaryData: [
        ['Role', 'Beginner', 'Intermediate', 'Expert'],
        ['Web Developer', '₹500-1500/hr', '₹1500-3000/hr', '₹3000-8000/hr'],
        ['Content Writer', '₹300-800/hr', '₹800-1500/hr', '₹1500-4000/hr'],
        ['Graphic Designer', '₹400-1000/hr', '₹1000-2500/hr', '₹2500-6000/hr'],
        ['Digital Marketer', '₹500-1200/hr', '₹1200-2500/hr', '₹2500-5000/hr'],
        ['Video Editor', '₹400-1000/hr', '₹1000-2000/hr', '₹2000-5000/hr'],
        ['Consultant', '₹800-2000/hr', '₹2000-5000/hr', '₹5000-15000/hr']
      ],
      companiesTitle: 'TOP FREELANCING PLATFORMS',
      companies: {
        'Global Platforms': 'Upwork, Fiverr, Freelancer, Toptal, 99designs, PeoplePerHour',
        'Indian Platforms': 'Truelancer, WorknHire, Guru, Flexiple, Turing (for tech)',
        'Niche Platforms': 'Contently (writing), Dribbble (design), GitHub Jobs (dev)',
        'Direct Clients': 'LinkedIn, AngelList, Twitter, Cold emails to startups/agencies'
      },
      resources: [
        ['Profile Setup:', 'Professional portfolio, Behance, Dribbble, GitHub, personal website'],
        ['Payment:', 'PayPal, Razorpay, Payoneer, Wise, Bank transfer'],
        ['Learning:', 'Skillshare, Domestika, Coursera, YouTube tutorials'],
        ['Tools:', 'Notion, Trello, Slack, Zoom, Invoice generators']
      ]
    };
  }

  if (careerGoal === 'business') {
    return {
      salaryTitle: 'STARTUP/BUSINESS INCOME POTENTIAL - INDIA 2025',
      salaryData: [
        ['Business Type', 'Year 1', 'Year 2-3', 'Year 4+'],
        ['Service Agency', '5-15 LPA', '15-40 LPA', '40-100+ LPA'],
        ['E-commerce', '2-10 LPA', '10-30 LPA', '30-100+ LPA'],
        ['SaaS Product', '0-5 LPA', '10-50 LPA', '50-500+ LPA'],
        ['Consulting', '8-20 LPA', '20-50 LPA', '50-150+ LPA'],
        ['D2C Brand', '3-15 LPA', '15-50 LPA', '50-200+ LPA'],
        ['Content Creator', '1-8 LPA', '8-30 LPA', '30-100+ LPA']
      ],
      companiesTitle: 'STARTUP ECOSYSTEM & RESOURCES',
      companies: {
        'Incubators': 'NSRCEL (IIM-B), T-Hub, CIIE, Atal Incubation Centers, IIT incubators',
        'Accelerators': 'Y Combinator, Sequoia Surge, Techstars India, 100X.VC',
        'Funding': 'AngelList, LetsVenture, Indian Angel Network, Shark Tank India',
        'Government': 'Startup India, MSME loans, Mudra loans, State startup policies'
      },
      resources: [
        ['Registration:', 'MCA portal, GST registration, Startup India recognition'],
        ['Legal:', 'Vakilsearch, LegalZoom, ClearTax for compliance'],
        ['Learning:', 'YC Startup School, First Round Review, a]16z podcast'],
        ['Networking:', 'Headstart, TiE, Nasscom, LinkedIn startup groups']
      ]
    };
  }

  if (careerGoal === 'higher_studies') {
    return {
      salaryTitle: 'POST HIGHER STUDIES SALARY - INDIA 2025',
      salaryData: [
        ['Degree', 'India Salary', 'Abroad Salary', 'Research/PhD'],
        ['MBA (IIM)', '20-35 LPA', '80-150 LPA (US)', '15-25 LPA'],
        ['MS (Tech)', '15-30 LPA', '60-120 LPA (US)', '20-40 LPA'],
        ['M.Tech (IIT)', '12-25 LPA', '50-100 LPA', '15-30 LPA'],
        ['MD/MS (Med)', '15-30 LPA', '100-300 LPA (US)', '20-40 LPA'],
        ['PhD', '8-15 LPA', '40-80 LPA', '12-25 LPA'],
        ['CA/CFA', '10-20 LPA', '40-80 LPA', '15-35 LPA']
      ],
      companiesTitle: 'TOP INSTITUTIONS & EXAMS',
      companies: {
        'India (Management)': 'IIMs, ISB, XLRI, FMS, MDI, SPJIMR - Exam: CAT, XAT, GMAT',
        'India (Tech)': 'IITs, IISc, NITs, BITS - Exam: GATE, JAM',
        'India (Medical)': 'AIIMS, PGIMER, JIPMER, CMC - Exam: NEET-PG, INICET',
        'Abroad': 'MIT, Stanford, Harvard, Oxford, Cambridge - Exam: GRE, GMAT, TOEFL, IELTS'
      },
      resources: [
        ['Exam Prep:', 'Unacademy, BYJU\'s, Career Launcher, TIME, IMS, Magoosh'],
        ['Scholarships:', 'MHRD, Fulbright, Commonwealth, Rhodes, university-specific'],
        ['Applications:', 'Statement of Purpose, LORs, research publications, internships'],
        ['Communities:', 'PaGaLGuY, GradCafe, Yocket, Reddit r/gradadmissions']
      ]
    };
  }

  if (careerGoal === 'career_switch') {
    return {
      salaryTitle: 'CAREER SWITCH ENTRY SALARIES - INDIA 2025',
      salaryData: [
        ['New Field', 'Entry (Switch)', 'After 2 yrs', 'After 5 yrs'],
        ['Tech/Software', '4-8 LPA', '10-18 LPA', '18-35 LPA'],
        ['Digital Marketing', '3-6 LPA', '6-12 LPA', '12-25 LPA'],
        ['Data Analytics', '4-8 LPA', '10-18 LPA', '18-35 LPA'],
        ['Product Mgmt', '8-15 LPA', '15-30 LPA', '30-60 LPA'],
        ['UX Design', '4-8 LPA', '10-18 LPA', '18-35 LPA'],
        ['HR/People Ops', '3-6 LPA', '6-12 LPA', '12-25 LPA']
      ],
      companiesTitle: 'TRANSITION-FRIENDLY EMPLOYERS',
      companies: {
        'Startups': 'Value potential over pedigree - Razorpay, Swiggy, CRED, Meesho, upGrad',
        'Consulting': 'Deloitte, Accenture, KPMG hire career changers with domain expertise',
        'Tech': 'Google, Microsoft, Amazon have programs for non-traditional backgrounds',
        'EdTech': 'BYJU\'s, Unacademy, upGrad actively hire career switchers'
      },
      resources: [
        ['Upskilling:', 'Coursera, Udemy, LinkedIn Learning, Scaler, upGrad'],
        ['Bootcamps:', 'Coding bootcamps, GA, Product School, Springboard'],
        ['Networking:', 'LinkedIn, Twitter, industry meetups, alumni networks'],
        ['Communities:', 'Career change subreddits, LinkedIn groups, Discord servers']
      ]
    };
  }

  // Medical/Healthcare Domain
  if (medicalCategories.includes(educationCategory)) {
    return {
      salaryTitle: 'HEALTHCARE SALARY BENCHMARKS - INDIA 2025',
      salaryData: [
        ['Role', 'Entry (0-2 yrs)', 'Mid (3-5 yrs)', 'Senior (6+ yrs)'],
        ['MBBS Doctor', '6-12 LPA', '15-25 LPA', '30-60 LPA'],
        ['Specialist (MD/MS)', '12-20 LPA', '25-45 LPA', '50-100+ LPA'],
        ['Staff Nurse', '2.5-5 LPA', '5-8 LPA', '8-15 LPA'],
        ['Pharmacist', '3-5 LPA', '5-10 LPA', '10-18 LPA'],
        ['Physiotherapist', '3-6 LPA', '6-12 LPA', '12-20 LPA'],
        ['Lab Technician', '2-4 LPA', '4-8 LPA', '8-15 LPA']
      ],
      companiesTitle: 'TOP HEALTHCARE EMPLOYERS',
      companies: {
        'Government Hospitals': 'AIIMS, PGIMER, JIPMER, GMC, ESI Hospitals, Railway Hospitals, Armed Forces Medical Services',
        'Private Hospital Chains': 'Apollo, Fortis, Max Healthcare, Manipal Hospitals, Medanta, Narayana Health, Aster DM',
        'Diagnostic Labs': 'Dr Lal PathLabs, Thyrocare, SRL Diagnostics, Metropolis, Suburban Diagnostics',
        'Pharma Companies': 'Sun Pharma, Cipla, Dr Reddy\'s, Lupin, Biocon, Zydus, Mankind'
      },
      resources: [
        ['Medical Portals:', 'Practo, NaukriHealth, DocPlexus, MediBuddy Jobs, LinkedIn Healthcare'],
        ['Exam Prep:', 'NEET-PG, FMGE, NEXT, State PG Entrances, AIIMS PG'],
        ['Learning:', 'Marrow, PrepLadder, DAMS, Lecturio, Osmosis, Medscape'],
        ['Journals:', 'NEJM, Lancet, BMJ, JAMA, Indian Journal of Medical Research']
      ]
    };
  }

  // Commerce/Finance Domain
  if (commerceCategories.includes(educationCategory)) {
    return {
      salaryTitle: 'COMMERCE & FINANCE SALARY BENCHMARKS - INDIA 2025',
      salaryData: [
        ['Role', 'Entry (0-2 yrs)', 'Mid (3-5 yrs)', 'Senior (6+ yrs)'],
        ['Chartered Accountant', '7-12 LPA', '15-30 LPA', '40-80 LPA'],
        ['Financial Analyst', '4-8 LPA', '10-18 LPA', '20-40 LPA'],
        ['Bank PO', '5-8 LPA', '8-15 LPA', '15-25 LPA'],
        ['Accountant', '3-5 LPA', '5-10 LPA', '10-18 LPA'],
        ['Tax Consultant', '4-7 LPA', '8-15 LPA', '15-30 LPA'],
        ['Auditor', '4-8 LPA', '10-18 LPA', '20-35 LPA']
      ],
      companiesTitle: 'TOP FINANCE & COMMERCE EMPLOYERS',
      companies: {
        'Big 4 Firms': 'Deloitte, PwC, EY, KPMG - For Audit, Tax, Consulting roles',
        'Banks (Public)': 'SBI, PNB, Bank of Baroda, Canara Bank, Union Bank, Indian Bank',
        'Banks (Private)': 'HDFC Bank, ICICI Bank, Axis Bank, Kotak, Yes Bank, IndusInd',
        'NBFCs & Fintech': 'Bajaj Finance, HDFC Ltd, L&T Finance, Paytm, PhonePe, Razorpay, CRED'
      },
      resources: [
        ['Certifications:', 'CA, CMA, CFA, FRM, ACCA, CS (Company Secretary)'],
        ['Exam Prep:', 'ICAI, ICMAI, CFA Institute, GARP, SSC, Bank PO/Clerk'],
        ['Learning:', 'Udemy, Coursera Finance, NSE Academy, BSE Institute, IIM Online'],
        ['Job Portals:', 'Naukri, LinkedIn, Indeed, CutShort, iimjobs']
      ]
    };
  }

  // Engineering/Tech Domain
  if (engineeringCategories.includes(educationCategory)) {
    return {
      salaryTitle: 'TECH & ENGINEERING SALARY BENCHMARKS - INDIA 2025',
      salaryData: [
        ['Role', 'Entry (0-2 yrs)', 'Mid (3-5 yrs)', 'Senior (6+ yrs)'],
        ['Software Developer', '4-10 LPA', '12-25 LPA', '25-50 LPA'],
        ['Data Scientist', '6-12 LPA', '15-30 LPA', '35-70 LPA'],
        ['DevOps Engineer', '5-10 LPA', '12-22 LPA', '25-45 LPA'],
        ['Product Manager', '8-15 LPA', '20-40 LPA', '45-80 LPA'],
        ['Full Stack Dev', '5-12 LPA', '15-28 LPA', '30-55 LPA'],
        ['ML Engineer', '6-14 LPA', '18-35 LPA', '40-75 LPA']
      ],
      companiesTitle: 'TOP TECH EMPLOYERS',
      companies: {
        'Product Companies': 'Google, Microsoft, Amazon, Meta, Apple, Netflix, Adobe, Uber, Flipkart',
        'Indian Tech Giants': 'TCS, Infosys, Wipro, HCL, Tech Mahindra, Cognizant, Mindtree',
        'Startups': 'Razorpay, Zerodha, CRED, Swiggy, Zomato, PhonePe, Groww, Meesho',
        'Consulting': 'McKinsey, BCG, Bain, Deloitte Digital, Accenture, ThoughtWorks'
      },
      resources: [
        ['Coding Practice:', 'LeetCode, HackerRank, CodeChef, Codeforces, GeeksforGeeks'],
        ['Certifications:', 'AWS, Azure, GCP, Kubernetes, Terraform, Salesforce'],
        ['Learning:', 'Coursera, Udemy, Scaler, Coding Ninjas, UpGrad, NPTEL'],
        ['Job Portals:', 'LinkedIn, AngelList, Instahyre, Cutshort, Turing']
      ]
    };
  }

  // Arts/Humanities Domain
  if (artsCategories.includes(educationCategory)) {
    return {
      salaryTitle: 'ARTS & HUMANITIES SALARY BENCHMARKS - INDIA 2025',
      salaryData: [
        ['Role', 'Entry (0-2 yrs)', 'Mid (3-5 yrs)', 'Senior (6+ yrs)'],
        ['Content Writer', '2.5-5 LPA', '5-10 LPA', '10-20 LPA'],
        ['HR Executive', '3-5 LPA', '6-12 LPA', '12-25 LPA'],
        ['Teacher/Lecturer', '3-6 LPA', '6-10 LPA', '10-18 LPA'],
        ['Journalist', '3-6 LPA', '6-12 LPA', '12-25 LPA'],
        ['Social Media Mgr', '3-6 LPA', '8-15 LPA', '15-30 LPA'],
        ['Govt Officer (UPSC)', '7-12 LPA', '12-20 LPA', '20-35 LPA']
      ],
      companiesTitle: 'TOP EMPLOYERS FOR ARTS GRADUATES',
      companies: {
        'Media Houses': 'Times of India, Hindustan Times, NDTV, India Today, The Hindu, News18',
        'Ed-Tech': 'BYJU\'s, Unacademy, Vedantu, PhysicsWallah, Testbook, upGrad',
        'Content Companies': 'Condé Nast, HT Media, Network18, Viacom18, Disney+Hotstar',
        'Government': 'UPSC, SSC, State PSCs, PSUs, Banking (IBPS), Teaching (CTET/TET)'
      },
      resources: [
        ['Govt Exams:', 'UPSC CSE, SSC CGL, State PSC, IBPS, CTET, NET/SET'],
        ['Content Skills:', 'WordPress, SEO, Google Analytics, Canva, Adobe Suite'],
        ['Learning:', 'Coursera, LinkedIn Learning, Skillshare, MasterClass, SWAYAM'],
        ['Job Portals:', 'Naukri, Indeed, LinkedIn, Glassdoor, Shine']
      ]
    };
  }

  // Default/General Domain
  return {
    salaryTitle: 'SALARY BENCHMARKS - INDIA 2025',
    salaryData: [
      ['Role', 'Entry (0-2 yrs)', 'Mid (3-5 yrs)', 'Senior (6+ yrs)'],
      ['Software Developer', '4-8 LPA', '10-18 LPA', '20-40 LPA'],
      ['Data Analyst', '4-7 LPA', '8-15 LPA', '15-30 LPA'],
      ['Business Analyst', '5-9 LPA', '10-18 LPA', '18-35 LPA'],
      ['Marketing Manager', '4-8 LPA', '10-18 LPA', '18-35 LPA'],
      ['HR Executive', '3-5 LPA', '6-12 LPA', '12-22 LPA'],
      ['Sales Executive', '2.5-5 LPA', '6-12 LPA', '12-25 LPA']
    ],
    companiesTitle: 'TOP HIRING COMPANIES',
    companies: {
      'Technology': 'TCS, Infosys, Wipro, HCL, Cognizant, Google, Microsoft, Amazon, Flipkart',
      'Finance': 'HDFC Bank, ICICI Bank, SBI, Kotak, Axis Bank, Paytm, Razorpay, Zerodha',
      'Consulting': 'Deloitte, PwC, EY, KPMG, McKinsey, BCG, Accenture'
    },
    resources: [
      ['Free Courses:', 'Coursera, edX, Khan Academy, NPTEL, freeCodeCamp'],
      ['Certifications:', 'Google Certificates, AWS, Azure, HubSpot'],
      ['Practice:', 'LeetCode, HackerRank, Kaggle, GeeksforGeeks'],
      ['Job Portals:', 'LinkedIn Jobs, Naukri, Indeed, AngelList, Instahyre']
    ]
  };
};

export default function ResultsPage() {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const [submission, setSubmission] = useState(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  useEffect(() => {
    fetchSubmission();
  }, [submissionId]);

  const fetchSubmission = async () => {
    try {
      const response = await axios.get(`${API}/career/submission/${submissionId}`);
      
      if (response.data.payment_status !== "completed") {
        toast.error("Please complete payment first");
        navigate(`/payment/${submissionId}`);
        return;
      }
      
      setSubmission(response.data);
    } catch (error) {
      console.error("Failed to fetch submission:", error);
      toast.error("Session not found");
      navigate("/");
    }
  };

  const generateCareerPDF = async () => {
    if (!submission) return;
    setIsGeneratingPDF(true);

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 18;
      const contentWidth = pageWidth - 2 * margin;
      let yPos = 0;

      const { form_data, career_results, resume_data } = submission;

      // Helper functions
      const addPageFooter = (pageNum, totalPages) => {
        pdf.setFontSize(9);
        pdf.setTextColor(130, 130, 130);
        pdf.text(`Page ${pageNum} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
        pdf.text('CAREERMAPINDIA | From Education to Earning', pageWidth / 2, pageHeight - 5, { align: 'center' });
      };

      const drawSectionHeader = (title, y) => {
        pdf.setFillColor(15, 23, 42);
        pdf.rect(margin, y, contentWidth, 10, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(13);
        pdf.setFont('helvetica', 'bold');
        pdf.text(title, margin + 5, y + 7);
        return y + 15;
      };

      // ========== PAGE 1: COVER & SUMMARY ==========
      // Header Banner
      pdf.setFillColor(15, 23, 42);
      pdf.rect(0, 0, pageWidth, 70, 'F');
      
      // Logo/Title
      pdf.setTextColor(245, 158, 11);
      pdf.setFontSize(32);
      pdf.setFont('helvetica', 'bold');
      pdf.text('CAREERMAPINDIA', margin, 30);
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Your Personalized Career Roadmap', margin, 42);
      
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`Prepared for: ${form_data.name}`, margin, 60);

      yPos = 85;

      // Executive Summary Box
      pdf.setFillColor(250, 250, 248);
      pdf.roundedRect(margin, yPos, contentWidth, 45, 3, 3, 'F');
      pdf.setDrawColor(245, 158, 11);
      pdf.setLineWidth(0.8);
      pdf.line(margin, yPos, margin, yPos + 45);
      
      pdf.setTextColor(15, 23, 42);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('EXECUTIVE SUMMARY', margin + 8, yPos + 12);
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(60, 60, 60);
      const summaryText = `Based on your ${form_data.highest_education} background from ${form_data.college_name || 'your institution'}, your skills in ${form_data.skills.slice(0, 3).join(', ')}, and career goal of ${form_data.career_goal}, we have identified ${career_results.careers.length} high-potential career paths. This report includes detailed salary information, growth trajectories, and a 30-day action plan.`;
      const summaryLines = pdf.splitTextToSize(summaryText, contentWidth - 16);
      pdf.text(summaryLines, margin + 8, yPos + 22);

      yPos += 55;

      // Profile Information
      yPos = drawSectionHeader('YOUR PROFILE', yPos);
      
      pdf.setFontSize(12);
      pdf.setTextColor(15, 23, 42);
      
      const profileItems = [
        ['Full Name:', form_data.name],
        ['Email:', form_data.email],
        ['Education:', `${form_data.highest_education} - ${form_data.stream_branch || 'General'}`],
        ['College:', form_data.college_name || 'Not specified'],
        ['Location:', form_data.college_location || `${form_data.location_tier} City`],
        ['Status:', form_data.current_year],
        ['Career Goal:', form_data.career_goal.charAt(0).toUpperCase() + form_data.career_goal.slice(1).replace('_', ' ')],
        ['Available Time:', form_data.time_available]
      ];

      profileItems.forEach(([label, value]) => {
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(100, 100, 100);
        pdf.text(label, margin + 5, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(15, 23, 42);
        pdf.text(value, margin + 50, yPos);
        yPos += 8;
      });

      yPos += 8;

      // Skills Section
      yPos = drawSectionHeader('YOUR SKILLS & INTERESTS', yPos);
      
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(15, 23, 42);
      pdf.text('Skills:', margin + 5, yPos);
      pdf.setFont('helvetica', 'normal');
      const skillsText = form_data.skills.join('  •  ');
      const skillsLines = pdf.splitTextToSize(skillsText, contentWidth - 10);
      pdf.text(skillsLines, margin + 5, yPos + 8);
      yPos += 8 + skillsLines.length * 6;

      pdf.setFont('helvetica', 'bold');
      pdf.text('Interests:', margin + 5, yPos);
      pdf.setFont('helvetica', 'normal');
      const interestsText = form_data.interests.join('  •  ');
      pdf.text(interestsText, margin + 5, yPos + 8);

      addPageFooter(1, 5);

      // ========== PAGE 2-3: CAREER PATHS ==========
      pdf.addPage();
      yPos = 20;

      pdf.setFillColor(15, 23, 42);
      pdf.rect(0, 0, pageWidth, 25, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('RECOMMENDED CAREER PATHS', margin, 16);

      yPos = 35;

      career_results.careers.forEach((career, index) => {
        if (yPos > pageHeight - 70) {
          addPageFooter(2, 5);
          pdf.addPage();
          pdf.setFillColor(15, 23, 42);
          pdf.rect(0, 0, pageWidth, 25, 'F');
          pdf.setTextColor(255, 255, 255);
          pdf.setFontSize(16);
          pdf.setFont('helvetica', 'bold');
          pdf.text('RECOMMENDED CAREER PATHS (Continued)', margin, 16);
          yPos = 35;
        }

        // Career Card
        pdf.setFillColor(index === 0 ? 255 : 252, index === 0 ? 251 : 252, index === 0 ? 235 : 252);
        pdf.roundedRect(margin, yPos, contentWidth, 50, 3, 3, 'F');
        
        // Rank badge
        pdf.setFillColor(15, 23, 42);
        pdf.circle(margin + 12, yPos + 12, 8, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.text(String(index + 1), margin + 9.5, yPos + 15);

        // Top Match badge
        if (index === 0) {
          pdf.setFillColor(245, 158, 11);
          pdf.roundedRect(pageWidth - margin - 30, yPos + 5, 28, 8, 2, 2, 'F');
          pdf.setFontSize(8);
          pdf.setTextColor(15, 23, 42);
          pdf.text('TOP MATCH', pageWidth - margin - 28, yPos + 10.5);
        }

        // Career title
        pdf.setTextColor(15, 23, 42);
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        pdf.text(career.title, margin + 25, yPos + 14);

        // Description
        if (career.description) {
          pdf.setFontSize(10);
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(80, 80, 80);
          pdf.text(career.description, margin + 25, yPos + 22);
        }

        // Details grid
        const col1 = margin + 8;
        const col2 = margin + contentWidth / 2;
        let detailY = yPos + 32;

        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(34, 139, 34);
        pdf.text('Entry Salary:', col1, detailY);
        pdf.setFont('helvetica', 'normal');
        pdf.text(career.entry_income, col1 + 35, detailY);

        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(30, 64, 175);
        pdf.text('Growth (3 yrs):', col2, detailY);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(15, 23, 42);
        pdf.text(career.growth_potential, col2 + 38, detailY);

        detailY += 8;
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(180, 83, 9);
        pdf.text('Time to Earn:', col1, detailY);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(15, 23, 42);
        pdf.text(career.time_to_earning, col1 + 35, detailY);

        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(100, 100, 100);
        pdf.text('Skills:', col2, detailY);
        pdf.setFont('helvetica', 'normal');
        const skillsStr = career.required_skills.slice(0, 3).join(', ');
        pdf.text(skillsStr, col2 + 18, detailY);

        yPos += 58;
      });

      addPageFooter(2, 5);

      // ========== PAGE 4: 30-DAY ACTION PLAN ==========
      pdf.addPage();
      
      pdf.setFillColor(15, 23, 42);
      pdf.rect(0, 0, pageWidth, 25, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('YOUR 30-DAY ACTION PLAN', margin, 16);

      yPos = 35;

      // Use the domain-specific checklist from backend
      const checklistItems = career_results.checklist || [];
      
      checklistItems.forEach((item) => {
        if (yPos > pageHeight - 35) {
          addPageFooter(4, 5);
          pdf.addPage();
          yPos = 25;
        }

        // Day badge
        pdf.setFillColor(15, 23, 42);
        pdf.roundedRect(margin, yPos, 28, 10, 2, 2, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'bold');
        pdf.text(`Day ${item.day}`, margin + 3, yPos + 7);

        // Action text
        pdf.setTextColor(15, 23, 42);
        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'normal');
        const actionLines = pdf.splitTextToSize(item.action, contentWidth - 35);
        pdf.text(actionLines, margin + 32, yPos + 7);

        yPos += Math.max(15, actionLines.length * 6 + 8);
      });

      addPageFooter(4, 5);

      // ========== PAGE 5: INDUSTRY INSIGHTS ==========
      pdf.addPage();
      
      pdf.setFillColor(15, 23, 42);
      pdf.rect(0, 0, pageWidth, 25, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('INDUSTRY INSIGHTS & RESOURCES', margin, 16);

      yPos = 35;

      // Get domain-specific content based on education category AND career goal
      const eduCategory = career_results.education_category || 'general';
      const careerGoal = form_data.career_goal || 'job';
      const domainContent = getDomainSpecificContent(eduCategory, careerGoal);

      // Salary Benchmarks
      yPos = drawSectionHeader(domainContent.salaryTitle, yPos);

      const salaryData = domainContent.salaryData;

      const colWidths = [50, 35, 35, 35];
      
      salaryData.forEach((row, rowIdx) => {
        let x = margin;
        row.forEach((cell, colIdx) => {
          if (rowIdx === 0) {
            pdf.setFillColor(15, 23, 42);
            pdf.rect(x, yPos, colWidths[colIdx], 9, 'F');
            pdf.setTextColor(255, 255, 255);
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(10);
          } else {
            pdf.setFillColor(rowIdx % 2 === 0 ? 248 : 255, rowIdx % 2 === 0 ? 248 : 255, rowIdx % 2 === 0 ? 248 : 255);
            pdf.rect(x, yPos, colWidths[colIdx], 9, 'F');
            pdf.setTextColor(15, 23, 42);
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(10);
          }
          pdf.text(cell, x + 3, yPos + 6.5);
          x += colWidths[colIdx];
        });
        yPos += 9;
      });

      yPos += 15;

      // Top Companies/Institutions
      yPos = drawSectionHeader(domainContent.companiesTitle, yPos);

      const companies = domainContent.companies;

      pdf.setFontSize(11);
      Object.entries(companies).forEach(([sector, list]) => {
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(15, 23, 42);
        pdf.text(`${sector}:`, margin + 5, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(80, 80, 80);
        const compLines = pdf.splitTextToSize(list, contentWidth - 10);
        pdf.text(compLines, margin + 5, yPos + 7);
        yPos += 7 + compLines.length * 5 + 5;
      });

      yPos += 10;

      // Learning Resources
      yPos = drawSectionHeader('RECOMMENDED LEARNING RESOURCES', yPos);

      const resources = domainContent.resources;

      pdf.setFontSize(11);
      resources.forEach(([label, value]) => {
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(15, 23, 42);
        pdf.text(label, margin + 5, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(80, 80, 80);
        pdf.text(value, margin + 40, yPos);
        yPos += 8;
      });

      // AI Suggestions
      if (career_results.ai_suggestions) {
        yPos += 10;
        yPos = drawSectionHeader('AI-POWERED PERSONALIZED INSIGHTS', yPos);
        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(60, 60, 60);
        const aiLines = pdf.splitTextToSize(career_results.ai_suggestions, contentWidth - 10);
        pdf.text(aiLines, margin + 5, yPos);
      }

      // Final Message
      yPos = pageHeight - 35;
      pdf.setFillColor(245, 158, 11);
      pdf.roundedRect(margin, yPos, contentWidth, 22, 3, 3, 'F');
      pdf.setTextColor(15, 23, 42);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Best of luck on your career journey!', pageWidth / 2, yPos + 9, { align: 'center' });
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Remember: Every expert was once a beginner. Stay consistent and keep learning.', pageWidth / 2, yPos + 17, { align: 'center' });

      addPageFooter(5, 5);

      pdf.save(`CareerPlan_${form_data.name.replace(/\s+/g, '_')}.pdf`);
      toast.success("5-Page Career Plan downloaded successfully!");
    } catch (error) {
      console.error("PDF error:", error);
      toast.error("Failed to generate PDF. Please try again.");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const generateResumePDF = async () => {
    if (!submission) return;
    setIsGeneratingPDF(true);

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      const contentWidth = pageWidth - 2 * margin;
      let yPos = 15;

      const { form_data, resume_data } = submission;
      const allSkills = Array.isArray(resume_data.skills) ? resume_data.skills : (resume_data.skills?.all || form_data.skills || []);

      // Left accent bar
      pdf.setFillColor(15, 23, 42);
      pdf.rect(0, 0, 6, pageHeight, 'F');

      // Name Header
      pdf.setFontSize(28);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(15, 23, 42);
      pdf.text(form_data.name.toUpperCase(), margin + 5, yPos + 8);

      // Target Role
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      pdf.text(resume_data.target_roles?.[0] || 'Professional', margin + 5, yPos + 18);

      yPos += 28;

      // Contact Bar
      pdf.setFillColor(248, 248, 248);
      pdf.rect(margin + 5, yPos, contentWidth - 5, 12, 'F');
      
      pdf.setFontSize(10);
      pdf.setTextColor(60, 60, 60);
      const contactInfo = `${form_data.email}   |   ${form_data.phone || 'Phone'}   |   ${form_data.college_location || form_data.location_tier + ' City'}, India`;
      pdf.text(contactInfo, margin + 10, yPos + 8);

      yPos += 20;

      // Helper for section headers
      const addSectionHeader = (title) => {
        pdf.setFillColor(15, 23, 42);
        pdf.rect(margin + 5, yPos, contentWidth - 5, 9, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.text(title, margin + 10, yPos + 6.5);
        yPos += 14;
      };

      // PROFESSIONAL SUMMARY
      addSectionHeader('PROFESSIONAL SUMMARY');
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(40, 40, 40);
      const summary = resume_data.professional_summary || `Results-driven ${form_data.highest_education} graduate from ${form_data.college_name || 'reputed institution'} with expertise in ${allSkills.slice(0, 3).join(', ')}. Seeking challenging opportunities in ${resume_data.target_roles?.[0] || 'relevant field'} to leverage skills and contribute to organizational growth. Committed to continuous learning and professional development.`;
      const summaryLines = pdf.splitTextToSize(summary, contentWidth - 15);
      pdf.text(summaryLines, margin + 8, yPos);
      yPos += summaryLines.length * 5 + 10;

      // EDUCATION
      addSectionHeader('EDUCATION');

      pdf.setFontSize(13);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(15, 23, 42);
      pdf.text(form_data.highest_education, margin + 8, yPos);

      yPos += 6;
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(60, 60, 60);
      
      if (form_data.stream_branch) {
        pdf.text(`Specialization: ${form_data.stream_branch}`, margin + 8, yPos);
        yPos += 6;
      }
      
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(15, 23, 42);
      pdf.text(form_data.college_name || 'Institution Name', margin + 8, yPos);
      
      yPos += 6;
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(80, 80, 80);
      const eduDetails = [];
      if (form_data.college_location) eduDetails.push(form_data.college_location);
      eduDetails.push(form_data.current_year);
      if (form_data.passing_year) eduDetails.push(`Year: ${form_data.passing_year}`);
      pdf.text(eduDetails.join('  |  '), margin + 8, yPos);
      
      if (form_data.subjects_studied && form_data.subjects_studied.length > 0) {
        yPos += 6;
        pdf.text(`Key Subjects: ${form_data.subjects_studied.join(', ')}`, margin + 8, yPos);
      }
      
      yPos += 12;

      // TECHNICAL SKILLS
      addSectionHeader('TECHNICAL SKILLS');

      const technicalSkills = resume_data.skills?.technical || allSkills.filter(s => 
        ['Python', 'Java', 'JavaScript', 'HTML/CSS', 'React', 'SQL', 'Machine Learning', 'Data Analysis', 'AutoCAD', 'Excel'].includes(s)
      );
      const softSkills = resume_data.skills?.soft || ['Communication', 'Problem Solving', 'Team Collaboration', 'Time Management'];
      const toolsSkills = resume_data.skills?.tools || allSkills.filter(s => 
        ['Tally', 'Photoshop', 'Video Editing', 'MS Office'].includes(s)
      );

      pdf.setFontSize(11);
      
      if (technicalSkills.length > 0) {
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(15, 23, 42);
        pdf.text('Technical:', margin + 8, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(60, 60, 60);
        pdf.text(technicalSkills.join('  •  '), margin + 35, yPos);
        yPos += 7;
      }

      if (softSkills.length > 0) {
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(15, 23, 42);
        pdf.text('Soft Skills:', margin + 8, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(60, 60, 60);
        pdf.text(softSkills.join('  •  '), margin + 35, yPos);
        yPos += 7;
      }

      if (toolsSkills.length > 0 || true) {
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(15, 23, 42);
        pdf.text('Tools:', margin + 8, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(60, 60, 60);
        pdf.text((toolsSkills.length > 0 ? toolsSkills : ['MS Office', 'Google Workspace']).join('  •  '), margin + 35, yPos);
        yPos += 7;
      }

      yPos += 8;

      // PROJECTS
      addSectionHeader('PROJECTS & ACHIEVEMENTS');

      const projects = resume_data.projects || [
        {
          title: 'Academic Project',
          description: `Completed comprehensive project in ${form_data.stream_branch || form_data.highest_education} demonstrating practical application of theoretical concepts.`,
          technologies: allSkills.slice(0, 3)
        }
      ];

      projects.forEach((project) => {
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(15, 23, 42);
        pdf.text(`▸  ${project.title}`, margin + 8, yPos);
        yPos += 6;
        
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(60, 60, 60);
        const projLines = pdf.splitTextToSize(project.description, contentWidth - 20);
        pdf.text(projLines, margin + 13, yPos);
        yPos += projLines.length * 4.5;
        
        if (project.technologies && project.technologies.length > 0) {
          pdf.setFont('helvetica', 'italic');
          pdf.setTextColor(100, 100, 100);
          pdf.text(`Technologies: ${project.technologies.join(', ')}`, margin + 13, yPos);
          yPos += 4;
        }
        yPos += 6;
      });

      yPos += 5;

      // CAREER OBJECTIVE
      addSectionHeader('CAREER OBJECTIVE');

      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(40, 40, 40);
      const objective = `To secure a challenging position as ${resume_data.target_roles?.[0] || 'a professional'} where I can utilize my skills in ${allSkills.slice(0, 2).join(' and ')} to contribute to organizational success. Seeking opportunities in ${form_data.location_tier} cities that offer professional growth and continuous learning.`;
      const objLines = pdf.splitTextToSize(objective, contentWidth - 15);
      pdf.text(objLines, margin + 8, yPos);
      yPos += objLines.length * 5 + 8;

      // TARGET ROLES
      addSectionHeader('TARGET ROLES');

      pdf.setFontSize(11);
      pdf.setTextColor(15, 23, 42);
      (resume_data.target_roles || []).slice(0, 4).forEach((role, i) => {
        pdf.setFont('helvetica', 'bold');
        pdf.text(`${i + 1}.`, margin + 8, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.text(role, margin + 15, yPos);
        yPos += 7;
      });

      yPos += 8;

      // PERSONAL DETAILS
      addSectionHeader('PERSONAL DETAILS');

      pdf.setFontSize(10);
      const personalDetails = [
        ['Full Name:', form_data.name],
        ['Email:', form_data.email],
        ['Phone:', form_data.phone || 'Available on request'],
        ['Location:', `${form_data.college_location || form_data.location_tier + ' City'}, India`],
        ['Languages:', 'English (Professional), Hindi (Native)']
      ];

      personalDetails.forEach(([label, value]) => {
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(100, 100, 100);
        pdf.text(label, margin + 8, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(15, 23, 42);
        pdf.text(value, margin + 40, yPos);
        yPos += 6;
      });

      // DECLARATION
      yPos += 10;
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'italic');
      pdf.setTextColor(100, 100, 100);
      pdf.text('Declaration: I hereby declare that the information provided above is true to the best of my knowledge.', margin + 8, yPos);
      
      yPos += 15;
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(15, 23, 42);
      pdf.setFontSize(12);
      pdf.text(form_data.name, margin + 8, yPos);
      
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      pdf.setTextColor(100, 100, 100);
      pdf.text(`Date: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}`, pageWidth - margin - 45, yPos);

      // Footer
      pdf.setFontSize(8);
      pdf.setTextColor(150, 150, 150);
      pdf.text('Resume generated by CAREERMAPINDIA | www.careermapindia.com', pageWidth / 2, pageHeight - 8, { align: 'center' });

      pdf.save(`Resume_${form_data.name.replace(/\s+/g, '_')}.pdf`);
      toast.success("Professional Resume downloaded successfully!");
    } catch (error) {
      console.error("Resume PDF error:", error);
      toast.error("Failed to generate resume. Please try again.");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  if (!submission) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your results...</p>
        </div>
      </div>
    );
  }

  const { career_results, resume_data, form_data } = submission;
  const allSkills = Array.isArray(resume_data?.skills) ? resume_data.skills : (resume_data?.skills?.all || form_data?.skills || []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading font-bold text-primary">CAREERMAPINDIA</span>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => navigate("/")}
            data-testid="home-btn"
          >
            <Home className="w-4 h-4 mr-2" />
            Home
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Success Banner */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Card className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <h1 className="font-heading text-xl md:text-2xl font-bold text-primary">
                  Congratulations, {form_data.name}!
                </h1>
                <p className="text-muted-foreground">
                  Your 5-page career plan & professional resume are ready for download.
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Download Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Button
              data-testid="download-career-plan-btn"
              size="lg"
              onClick={generateCareerPDF}
              disabled={isGeneratingPDF}
              className="w-full h-20 rounded-2xl bg-primary text-white hover:bg-primary/90 text-lg font-bold shadow-xl shadow-primary/25 active:scale-[0.98] transition-transform flex-col gap-1"
            >
              <Download className="w-6 h-6" />
              <span>Download Career Plan</span>
              <span className="text-xs font-normal opacity-80">5-Page Comprehensive PDF</span>
            </Button>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Button
              data-testid="download-resume-btn"
              size="lg"
              onClick={generateResumePDF}
              disabled={isGeneratingPDF}
              className="w-full h-20 rounded-2xl bg-secondary text-primary hover:bg-secondary/90 text-lg font-bold shadow-xl shadow-secondary/25 active:scale-[0.98] transition-transform flex-col gap-1"
            >
              <FileText className="w-6 h-6" />
              <span>Download Resume</span>
              <span className="text-xs font-normal opacity-80">Professional ATS-Friendly PDF</span>
            </Button>
          </motion.div>
        </div>

        {/* What's Included */}
        <Card className="p-6 mb-8 bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
          <h3 className="font-heading font-bold text-primary mb-4 flex items-center gap-2 text-lg">
            <Sparkles className="w-5 h-5 text-amber-600" />
            What&apos;s Included in Your Downloads
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-primary mb-2">Career Plan (5 Pages)</h4>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" />Executive Summary & Profile</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" />8 Career Paths with Salaries</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" />30-Day Action Plan</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" />Industry Salary Benchmarks</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" />Top Companies & Resources</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-primary mb-2">Professional Resume</h4>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" />Professional Summary</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" />Education with College Details</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" />Categorized Skills</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" />Projects & Achievements</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" />Career Objective & Target Roles</li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Results Content */}
        <Tabs defaultValue="careers" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 h-12">
            <TabsTrigger value="careers" data-testid="tab-careers">Career Paths</TabsTrigger>
            <TabsTrigger value="checklist" data-testid="tab-checklist">30-Day Plan</TabsTrigger>
            <TabsTrigger value="resume" data-testid="tab-resume">Resume Preview</TabsTrigger>
          </TabsList>

          {/* Career Paths Tab */}
          <TabsContent value="careers" className="space-y-4">
            {career_results.careers.map((career, index) => (
              <motion.div
                key={career.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="font-heading text-lg font-bold text-primary">
                          {career.title}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {career.description || `Time to first earning: ${career.time_to_earning}`}
                        </p>
                      </div>
                    </div>
                    {index === 0 && (
                      <Badge className="bg-secondary text-primary font-bold">Top Match</Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <IndianRupee className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="text-xs text-muted-foreground">Entry Salary</p>
                        <p className="font-bold text-green-600">{career.entry_income}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-xs text-muted-foreground">Growth (3 yrs)</p>
                        <p className="font-bold text-blue-600">{career.growth_potential}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-orange-600" />
                      <div>
                        <p className="text-xs text-muted-foreground">Time to Earn</p>
                        <p className="font-semibold">{career.time_to_earning}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {career.required_skills.map((skill) => (
                      <Badge key={skill} variant="outline" className="bg-muted/50">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </Card>
              </motion.div>
            ))}

            {career_results.ai_suggestions && (
              <Card className="p-6 bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <h3 className="font-heading font-bold text-primary">AI-Powered Insights</h3>
                </div>
                <p className="text-foreground whitespace-pre-line">{career_results.ai_suggestions}</p>
              </Card>
            )}
          </TabsContent>

          {/* 30-Day Checklist Tab */}
          <TabsContent value="checklist">
            <Card className="p-6">
              <h3 className="font-heading text-lg font-bold text-primary mb-6">Your 30-Day Action Plan</h3>
              <div className="space-y-4">
                {career_results.checklist.map((item, index) => (
                  <motion.div
                    key={item.day}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-start gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <div className="w-20 h-10 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-sm">Day {item.day}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-foreground font-medium">{item.action}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Resume Preview Tab */}
          <TabsContent value="resume">
            <Card className="p-6">
              <div className="bg-white border-2 rounded-xl p-8 max-w-2xl mx-auto shadow-lg">
                <div className="border-l-4 border-primary pl-6">
                  <h2 className="font-heading text-2xl font-bold text-primary uppercase tracking-wide">
                    {form_data.name}
                  </h2>
                  <p className="text-lg text-muted-foreground mt-1">
                    {resume_data?.target_roles?.[0] || 'Professional'}
                  </p>
                  <div className="flex flex-wrap gap-3 mt-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Mail className="w-4 h-4" />{form_data.email}</span>
                    <span className="flex items-center gap-1"><Phone className="w-4 h-4" />{form_data.phone || 'Phone'}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{form_data.college_location || form_data.location_tier}</span>
                  </div>
                </div>

                <div className="mt-6 space-y-5">
                  <div>
                    <h3 className="font-bold text-primary uppercase text-sm tracking-wider mb-2 bg-primary/10 inline-block px-3 py-1 rounded">
                      Education
                    </h3>
                    <p className="font-semibold">{form_data.highest_education} - {form_data.stream_branch || 'General'}</p>
                    <p className="text-primary font-medium">{form_data.college_name || 'Institution'}</p>
                    <p className="text-sm text-muted-foreground">
                      {form_data.college_location} | {form_data.current_year} {form_data.passing_year ? `| ${form_data.passing_year}` : ''}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-bold text-primary uppercase text-sm tracking-wider mb-2 bg-primary/10 inline-block px-3 py-1 rounded">
                      Skills
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {allSkills.map((skill) => (
                        <Badge key={skill} variant="secondary">{skill}</Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-primary uppercase text-sm tracking-wider mb-2 bg-primary/10 inline-block px-3 py-1 rounded">
                      Target Roles
                    </h3>
                    <ul className="space-y-1">
                      {(resume_data?.target_roles || []).slice(0, 4).map((role, i) => (
                        <li key={role} className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-secondary text-primary text-xs flex items-center justify-center font-bold">{i + 1}</span>
                          {role}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              <p className="text-center text-sm text-muted-foreground mt-4">
                This is a preview. Download the PDF for the complete professional resume.
              </p>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Share Section */}
        <Card className="p-6 mt-8 text-center">
          <h3 className="font-heading font-bold text-primary mb-2">Found this helpful?</h3>
          <p className="text-muted-foreground mb-4">Share CAREERMAPINDIA with friends who need career guidance</p>
          <Button variant="outline" className="rounded-full">
            <Share2 className="w-4 h-4 mr-2" />
            Share with Friends
          </Button>
        </Card>
      </main>

      <footer className="py-8 px-4 border-t border-border mt-12">
        <div className="max-w-5xl mx-auto text-center text-sm text-muted-foreground">
          <p>© 2025 CAREERMAPINDIA. From Education to Earning.</p>
        </div>
      </footer>
    </div>
  );
}
