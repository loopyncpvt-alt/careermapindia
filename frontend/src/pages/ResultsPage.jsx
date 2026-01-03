import { useState, useEffect, useRef } from "react";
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
  Home
} from "lucide-react";
import { motion } from "framer-motion";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ResultsPage() {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const [submission, setSubmission] = useState(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const careerPlanRef = useRef(null);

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

  // Helper function to add page header
  const addPageHeader = (pdf, pageNum, totalPages, title) => {
    const pageWidth = pdf.internal.pageSize.getWidth();
    pdf.setFillColor(15, 23, 42);
    pdf.rect(0, 0, pageWidth, 25, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('CAREERMAPINDIA', 15, 16);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(title, pageWidth / 2, 16, { align: 'center' });
    pdf.text(`Page ${pageNum}/${totalPages}`, pageWidth - 15, 16, { align: 'right' });
  };

  // Helper function to add page footer
  const addPageFooter = (pdf) => {
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    pdf.setFontSize(8);
    pdf.setTextColor(120, 120, 120);
    pdf.text('© 2025 CAREERMAPINDIA | www.careermapindia.com | From Education to Earning', pageWidth / 2, pageHeight - 10, { align: 'center' });
  };

  // Helper to draw section title
  const drawSectionTitle = (pdf, title, yPos, margin) => {
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(15, 23, 42);
    pdf.text(title, margin, yPos);
    pdf.setLineWidth(0.5);
    pdf.setDrawColor(245, 158, 11);
    pdf.line(margin, yPos + 2, margin + 50, yPos + 2);
    return yPos + 10;
  };

  const generateCareerPDF = async () => {
    if (!submission) return;
    setIsGeneratingPDF(true);

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      const contentWidth = pageWidth - 2 * margin;
      let yPos = 35;

      const { form_data, career_results, resume_data } = submission;

      // ==================== PAGE 1: Cover & Executive Summary ====================
      // Cover Header
      pdf.setFillColor(15, 23, 42);
      pdf.rect(0, 0, pageWidth, 80, 'F');
      
      pdf.setTextColor(245, 158, 11);
      pdf.setFontSize(28);
      pdf.setFont('helvetica', 'bold');
      pdf.text('CAREERMAPINDIA', margin, 35);
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Personalized Career Roadmap & Strategy Report', margin, 48);
      
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`Prepared for: ${form_data.name}`, margin, 68);
      
      yPos = 95;
      pdf.setTextColor(15, 23, 42);

      // Executive Summary Box
      pdf.setFillColor(250, 250, 249);
      pdf.roundedRect(margin, yPos - 5, contentWidth, 50, 3, 3, 'F');
      
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('EXECUTIVE SUMMARY', margin + 5, yPos + 5);
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(60, 60, 60);
      const summaryText = `Based on your educational background in ${form_data.highest_education} (${form_data.stream_branch || 'General'}), your skill set, and career aspirations towards ${form_data.career_goal}, we have identified ${career_results.careers.length} high-potential career paths tailored specifically for you. This comprehensive report provides detailed insights into each career option, including salary expectations, growth trajectories, required skills, and a personalized 30-day action plan.`;
      const summaryLines = pdf.splitTextToSize(summaryText, contentWidth - 10);
      pdf.text(summaryLines, margin + 5, yPos + 15);
      
      yPos += 60;

      // Profile Summary
      yPos = drawSectionTitle(pdf, 'YOUR PROFILE SNAPSHOT', yPos, margin);
      
      const profileData = [
        ['Full Name', form_data.name],
        ['Education', `${form_data.highest_education} - ${form_data.stream_branch || 'General'}`],
        ['Current Status', form_data.current_year],
        ['Location', `${form_data.location_tier} City, India`],
        ['Career Goal', form_data.career_goal.charAt(0).toUpperCase() + form_data.career_goal.slice(1).replace('_', ' ')],
        ['Time Availability', form_data.time_available],
        ['Financial Priority', form_data.financial_pressure || 'Medium']
      ];

      pdf.setFontSize(10);
      profileData.forEach((row, i) => {
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(100, 100, 100);
        pdf.text(row[0] + ':', margin, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(15, 23, 42);
        pdf.text(row[1], margin + 45, yPos);
        yPos += 7;
      });

      yPos += 10;

      // Skills & Interests
      yPos = drawSectionTitle(pdf, 'SKILLS & INTERESTS ANALYSIS', yPos, margin);
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Technical & Soft Skills:', margin, yPos);
      yPos += 6;
      pdf.setFont('helvetica', 'normal');
      const skillsText = form_data.skills.length > 0 ? form_data.skills.join(' • ') : 'Communication • Computer Basics';
      const skillsLines = pdf.splitTextToSize(skillsText, contentWidth);
      pdf.text(skillsLines, margin, yPos);
      yPos += skillsLines.length * 5 + 5;

      pdf.setFont('helvetica', 'bold');
      pdf.text('Areas of Interest:', margin, yPos);
      yPos += 6;
      pdf.setFont('helvetica', 'normal');
      const interestsText = form_data.interests.length > 0 ? form_data.interests.join(' • ') : 'Technology • Growth';
      const interestLines = pdf.splitTextToSize(interestsText, contentWidth);
      pdf.text(interestLines, margin, yPos);

      addPageFooter(pdf);

      // ==================== PAGE 2-3: Detailed Career Paths ====================
      pdf.addPage();
      addPageHeader(pdf, 2, 5, 'Career Paths Analysis');
      yPos = 35;

      yPos = drawSectionTitle(pdf, 'RECOMMENDED CAREER PATHS', yPos, margin);
      
      pdf.setFontSize(10);
      pdf.setTextColor(60, 60, 60);
      pdf.text('Based on your profile, here are your top career matches ranked by compatibility:', margin, yPos);
      yPos += 12;

      career_results.careers.forEach((career, index) => {
        if (yPos > pageHeight - 80) {
          addPageFooter(pdf);
          pdf.addPage();
          addPageHeader(pdf, 3, 5, 'Career Paths Analysis (Continued)');
          yPos = 35;
        }

        // Career Card
        pdf.setFillColor(index === 0 ? 245 : 250, index === 0 ? 248 : 250, index === 0 ? 255 : 249);
        pdf.roundedRect(margin, yPos - 3, contentWidth, 55, 2, 2, 'F');
        
        if (index === 0) {
          pdf.setFillColor(245, 158, 11);
          pdf.roundedRect(pageWidth - margin - 30, yPos, 25, 8, 2, 2, 'F');
          pdf.setFontSize(7);
          pdf.setTextColor(15, 23, 42);
          pdf.text('TOP MATCH', pageWidth - margin - 28, yPos + 5.5);
        }

        // Career number badge
        pdf.setFillColor(15, 23, 42);
        pdf.circle(margin + 8, yPos + 8, 6, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.text(String(index + 1), margin + 6, yPos + 10);

        // Career title
        pdf.setTextColor(15, 23, 42);
        pdf.setFontSize(13);
        pdf.setFont('helvetica', 'bold');
        pdf.text(career.title, margin + 20, yPos + 10);

        // Career details grid
        pdf.setFontSize(9);
        const col1 = margin + 5;
        const col2 = margin + 95;
        let detailY = yPos + 20;

        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(34, 139, 34);
        pdf.text('Entry Salary:', col1, detailY);
        pdf.setFont('helvetica', 'normal');
        pdf.text(career.entry_income, col1 + 28, detailY);

        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(65, 105, 225);
        pdf.text('Growth (3 yrs):', col2, detailY);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(15, 23, 42);
        pdf.text(career.growth_potential, col2 + 30, detailY);

        detailY += 8;
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(255, 140, 0);
        pdf.text('Time to Earning:', col1, detailY);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(15, 23, 42);
        pdf.text(career.time_to_earning, col1 + 35, detailY);

        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(100, 100, 100);
        pdf.text('Growth Path:', col2, detailY);
        pdf.setFont('helvetica', 'normal');
        const pathLines = pdf.splitTextToSize(career.growth_path, 70);
        pdf.text(pathLines[0], col2 + 28, detailY);

        detailY += 8;
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(100, 100, 100);
        pdf.text('Key Skills Required:', col1, detailY);
        pdf.setFont('helvetica', 'normal');
        pdf.text(career.required_skills.join(', '), col1 + 40, detailY);

        yPos += 62;
      });

      addPageFooter(pdf);

      // ==================== PAGE 4: 30-Day Action Plan & Industry Insights ====================
      pdf.addPage();
      addPageHeader(pdf, 4, 5, '30-Day Action Plan');
      yPos = 35;

      yPos = drawSectionTitle(pdf, 'YOUR 30-DAY ACTION PLAN', yPos, margin);
      
      pdf.setFontSize(10);
      pdf.setTextColor(60, 60, 60);
      pdf.text('Follow this structured plan to kickstart your career journey:', margin, yPos);
      yPos += 10;

      const detailedChecklist = [
        { day: '1-3', title: 'Profile Setup', actions: ['Update LinkedIn profile with keywords from target roles', 'Create/update professional email signature', 'Prepare a 30-second elevator pitch about yourself', 'Research top 10 companies in your target industry'] },
        { day: '4-7', title: 'Skill Assessment', actions: ['Take online skill assessments in your domain', 'Identify 2-3 key skills gaps', 'Enroll in free courses (Coursera, YouTube, NPTEL)', 'Practice one technical skill daily for 1 hour'] },
        { day: '8-14', title: 'Resume & Applications', actions: ['Customize resume for each job type', 'Apply to 5-10 relevant positions daily', 'Register on Naukri, LinkedIn Jobs, Indeed', 'Follow target companies on social media'] },
        { day: '15-21', title: 'Interview Prep', actions: ['Practice common interview questions', 'Prepare STAR method answers for behavioral questions', 'Research salary ranges for negotiations', 'Mock interview with friend or mentor'] },
        { day: '22-28', title: 'Networking', actions: ['Connect with 10 professionals on LinkedIn daily', 'Join relevant WhatsApp/Telegram groups', 'Attend virtual meetups or webinars', 'Reach out to alumni from your college'] },
        { day: '29-30', title: 'Review & Optimize', actions: ['Follow up on all applications', 'Update resume based on interview feedback', 'Set goals for next 30 days', 'Celebrate small wins and stay motivated'] }
      ];

      detailedChecklist.forEach((week) => {
        if (yPos > pageHeight - 50) {
          addPageFooter(pdf);
          pdf.addPage();
          addPageHeader(pdf, 4, 5, '30-Day Action Plan (Continued)');
          yPos = 35;
        }

        pdf.setFillColor(15, 23, 42);
        pdf.roundedRect(margin, yPos - 2, 25, 10, 2, 2, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.text(`Day ${week.day}`, margin + 3, yPos + 4.5);

        pdf.setTextColor(15, 23, 42);
        pdf.setFontSize(11);
        pdf.text(week.title, margin + 30, yPos + 4);

        yPos += 12;
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(60, 60, 60);

        week.actions.forEach((action) => {
          pdf.text('○ ' + action, margin + 5, yPos);
          yPos += 5;
        });
        yPos += 5;
      });

      addPageFooter(pdf);

      // ==================== PAGE 5: Industry Insights & Resources ====================
      pdf.addPage();
      addPageHeader(pdf, 5, 5, 'Industry Insights & Resources');
      yPos = 35;

      yPos = drawSectionTitle(pdf, 'INDUSTRY SALARY BENCHMARKS (INDIA 2025)', yPos, margin);

      const salaryData = [
        ['Role', 'Entry (0-2 yrs)', 'Mid (3-5 yrs)', 'Senior (6+ yrs)'],
        ['Software Developer', '4-8 LPA', '10-18 LPA', '20-40 LPA'],
        ['Data Analyst', '4-7 LPA', '8-15 LPA', '15-30 LPA'],
        ['Product Manager', '8-15 LPA', '15-25 LPA', '30-50 LPA'],
        ['Digital Marketer', '3-6 LPA', '6-12 LPA', '12-25 LPA'],
        ['Business Analyst', '5-9 LPA', '10-18 LPA', '18-35 LPA'],
        ['UI/UX Designer', '4-8 LPA', '8-15 LPA', '15-30 LPA']
      ];

      pdf.setFontSize(9);
      const colWidths = [45, 35, 35, 35];
      const startX = margin;

      salaryData.forEach((row, rowIndex) => {
        let x = startX;
        row.forEach((cell, colIndex) => {
          if (rowIndex === 0) {
            pdf.setFillColor(15, 23, 42);
            pdf.rect(x, yPos - 4, colWidths[colIndex], 8, 'F');
            pdf.setTextColor(255, 255, 255);
            pdf.setFont('helvetica', 'bold');
          } else {
            pdf.setFillColor(rowIndex % 2 === 0 ? 250 : 255, rowIndex % 2 === 0 ? 250 : 255, rowIndex % 2 === 0 ? 249 : 255);
            pdf.rect(x, yPos - 4, colWidths[colIndex], 8, 'F');
            pdf.setTextColor(15, 23, 42);
            pdf.setFont('helvetica', 'normal');
          }
          pdf.text(cell, x + 2, yPos + 1);
          x += colWidths[colIndex];
        });
        yPos += 8;
      });

      yPos += 15;
      yPos = drawSectionTitle(pdf, 'TOP HIRING COMPANIES IN YOUR DOMAIN', yPos, margin);

      const companies = {
        'Technology': ['TCS', 'Infosys', 'Wipro', 'HCL', 'Tech Mahindra', 'Cognizant', 'Accenture', 'IBM', 'Google', 'Microsoft', 'Amazon', 'Flipkart'],
        'Finance': ['HDFC Bank', 'ICICI Bank', 'SBI', 'Kotak', 'Axis Bank', 'Bajaj Finance', 'Paytm', 'PhonePe', 'Razorpay', 'Zerodha'],
        'Healthcare': ['Apollo', 'Fortis', 'Max Healthcare', 'Manipal', 'AIIMS', 'Practo', 'PharmEasy', '1mg', 'Cipla', 'Sun Pharma']
      };

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(60, 60, 60);

      Object.entries(companies).forEach(([sector, companyList]) => {
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(15, 23, 42);
        pdf.text(sector + ':', margin, yPos);
        yPos += 5;
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(60, 60, 60);
        const companyText = pdf.splitTextToSize(companyList.join(', '), contentWidth);
        pdf.text(companyText, margin, yPos);
        yPos += companyText.length * 5 + 5;
      });

      yPos += 10;
      yPos = drawSectionTitle(pdf, 'RECOMMENDED LEARNING RESOURCES', yPos, margin);

      const resources = [
        { category: 'Free Courses', items: 'Coursera, edX, Khan Academy, NPTEL, YouTube tutorials' },
        { category: 'Certifications', items: 'Google Certificates, AWS, Azure, HubSpot, Meta Blueprint' },
        { category: 'Practice Platforms', items: 'LeetCode, HackerRank, GeeksforGeeks, Kaggle' },
        { category: 'Job Portals', items: 'LinkedIn Jobs, Naukri, Indeed, AngelList, Instahyre' },
        { category: 'Networking', items: 'LinkedIn, Twitter/X, Discord communities, Reddit' }
      ];

      resources.forEach((res) => {
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(15, 23, 42);
        pdf.text(res.category + ':', margin, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(60, 60, 60);
        pdf.text(res.items, margin + 35, yPos);
        yPos += 7;
      });

      // AI Suggestions if available
      if (career_results.ai_suggestions) {
        yPos += 10;
        yPos = drawSectionTitle(pdf, 'AI-POWERED PERSONALIZED INSIGHTS', yPos, margin);
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(60, 60, 60);
        const aiLines = pdf.splitTextToSize(career_results.ai_suggestions, contentWidth);
        pdf.text(aiLines, margin, yPos);
      }

      // Final message
      yPos = pageHeight - 40;
      pdf.setFillColor(245, 158, 11);
      pdf.roundedRect(margin, yPos, contentWidth, 20, 3, 3, 'F');
      pdf.setTextColor(15, 23, 42);
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Best of luck on your career journey!', pageWidth / 2, yPos + 8, { align: 'center' });
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Remember: Every expert was once a beginner. Stay consistent and keep learning.', pageWidth / 2, yPos + 15, { align: 'center' });

      addPageFooter(pdf);

      pdf.save(`CareerPlan_${form_data.name.replace(/\s+/g, '_')}.pdf`);
      toast.success("5-Page Career Plan PDF downloaded!");
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate PDF");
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

      const { form_data, career_results, resume_data } = submission;

      // ==================== HEADER SECTION ====================
      // Name with accent bar
      pdf.setFillColor(15, 23, 42);
      pdf.rect(0, 0, 8, pageHeight, 'F'); // Left accent bar

      pdf.setFontSize(28);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(15, 23, 42);
      pdf.text(resume_data.personal.name.toUpperCase(), margin + 5, yPos + 10);
      
      // Target Role
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      pdf.text(resume_data.target_roles[0] || 'Professional', margin + 5, yPos + 20);
      
      yPos += 30;
      
      // Contact Info Bar
      pdf.setFillColor(250, 250, 249);
      pdf.rect(margin + 5, yPos, contentWidth - 5, 12, 'F');
      
      pdf.setFontSize(9);
      pdf.setTextColor(60, 60, 60);
      const contactInfo = `📧 ${resume_data.personal.email}    📱 ${resume_data.personal.phone}    📍 ${resume_data.personal.location}`;
      pdf.text(contactInfo, margin + 10, yPos + 8);
      
      yPos += 20;

      // ==================== PROFESSIONAL SUMMARY ====================
      pdf.setFillColor(15, 23, 42);
      pdf.rect(margin + 5, yPos, contentWidth - 5, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('PROFESSIONAL SUMMARY', margin + 10, yPos + 5.5);
      yPos += 12;

      pdf.setTextColor(40, 40, 40);
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      
      const summaryText = `Results-driven ${form_data.highest_education} graduate with a strong foundation in ${form_data.stream_branch || 'relevant domain'}. Demonstrated proficiency in ${form_data.skills.slice(0, 3).join(', ')}. Seeking to leverage academic knowledge and practical skills to contribute effectively as a ${resume_data.target_roles[0] || 'professional'}. Committed to continuous learning and professional growth with a focus on ${form_data.interests.slice(0, 2).join(' and ')}.`;
      
      const summaryLines = pdf.splitTextToSize(summaryText, contentWidth - 10);
      pdf.text(summaryLines, margin + 5, yPos);
      yPos += summaryLines.length * 5 + 10;

      // ==================== EDUCATION ====================
      pdf.setFillColor(15, 23, 42);
      pdf.rect(margin + 5, yPos, contentWidth - 5, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('EDUCATION', margin + 10, yPos + 5.5);
      yPos += 12;

      pdf.setTextColor(15, 23, 42);
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text(resume_data.education.degree, margin + 5, yPos);
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      pdf.text(`Specialization: ${resume_data.education.stream}`, margin + 5, yPos + 6);
      pdf.text(`Status: ${resume_data.education.year}`, margin + 5, yPos + 12);
      
      if (resume_data.education.subjects && resume_data.education.subjects.length > 0) {
        pdf.text(`Key Subjects: ${resume_data.education.subjects.join(', ')}`, margin + 5, yPos + 18);
        yPos += 28;
      } else {
        yPos += 22;
      }

      // ==================== TECHNICAL SKILLS ====================
      pdf.setFillColor(15, 23, 42);
      pdf.rect(margin + 5, yPos, contentWidth - 5, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('TECHNICAL SKILLS', margin + 10, yPos + 5.5);
      yPos += 12;

      // Handle both old format (array) and new format (object)
      const skillsData = resume_data.skills;
      const allSkills = Array.isArray(skillsData) ? skillsData : (skillsData?.all || []);
      
      const skillCategories = {
        'Technical': Array.isArray(skillsData) 
          ? allSkills.filter(s => ['Python', 'Java', 'JavaScript', 'HTML/CSS', 'React', 'SQL', 'Machine Learning', 'Data Analysis', 'AutoCAD'].includes(s))
          : (skillsData?.technical || []),
        'Tools & Software': Array.isArray(skillsData)
          ? allSkills.filter(s => ['Excel', 'Tally', 'Photoshop', 'Video Editing'].includes(s))
          : (skillsData?.tools || []),
        'Soft Skills': Array.isArray(skillsData)
          ? allSkills.filter(s => ['Communication', 'Leadership', 'Problem Solving', 'Sales'].includes(s))
          : (skillsData?.soft || []),
        'Domain Knowledge': Array.isArray(skillsData)
          ? allSkills.filter(s => ['Digital Marketing', 'Content Writing', 'Accounting', 'Finance', 'Banking Operations'].includes(s))
          : (skillsData?.domain || [])
      };

      pdf.setFontSize(10);
      Object.entries(skillCategories).forEach(([category, categorySkills]) => {
        if (categorySkills && categorySkills.length > 0) {
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(15, 23, 42);
          pdf.text(category + ':', margin + 5, yPos);
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(60, 60, 60);
          pdf.text(categorySkills.join(' • '), margin + 45, yPos);
          yPos += 7;
        }
      });

      // If no categorization worked, show all skills
      if (Object.values(skillCategories).every(arr => !arr || arr.length === 0)) {
        pdf.setTextColor(60, 60, 60);
        pdf.setFont('helvetica', 'normal');
        const skillsText = pdf.splitTextToSize(allSkills.join(' • '), contentWidth - 10);
        pdf.text(skillsText, margin + 5, yPos);
        yPos += skillsText.length * 5;
      }

      yPos += 8;

      // ==================== CAREER OBJECTIVE ====================
      pdf.setFillColor(15, 23, 42);
      pdf.rect(margin + 5, yPos, contentWidth - 5, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('CAREER OBJECTIVE', margin + 10, yPos + 5.5);
      yPos += 12;

      pdf.setTextColor(40, 40, 40);
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      
      const objectiveText = `To secure a challenging position as ${resume_data.target_roles[0] || 'a professional'} where I can utilize my skills in ${form_data.skills.slice(0, 2).join(' and ')} to contribute to organizational success while continuously developing my expertise. Open to opportunities in ${form_data.location_tier} cities with commitment to deliver results and grow professionally.`;
      
      const objectiveLines = pdf.splitTextToSize(objectiveText, contentWidth - 10);
      pdf.text(objectiveLines, margin + 5, yPos);
      yPos += objectiveLines.length * 5 + 10;

      // ==================== TARGET ROLES ====================
      pdf.setFillColor(15, 23, 42);
      pdf.rect(margin + 5, yPos, contentWidth - 5, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('TARGET ROLES', margin + 10, yPos + 5.5);
      yPos += 12;

      pdf.setFontSize(10);
      pdf.setTextColor(15, 23, 42);
      resume_data.target_roles.forEach((role, i) => {
        pdf.setFont('helvetica', 'bold');
        pdf.text(`${i + 1}. ${role}`, margin + 5, yPos);
        yPos += 6;
      });
      yPos += 5;

      // ==================== AREAS OF INTEREST ====================
      if (resume_data.interests && resume_data.interests.length > 0) {
        pdf.setFillColor(15, 23, 42);
        pdf.rect(margin + 5, yPos, contentWidth - 5, 8, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'bold');
        pdf.text('AREAS OF INTEREST', margin + 10, yPos + 5.5);
        yPos += 12;

        pdf.setTextColor(60, 60, 60);
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        pdf.text(resume_data.interests.join(' • '), margin + 5, yPos);
        yPos += 10;
      }

      // ==================== PROJECTS (Placeholder) ====================
      pdf.setFillColor(15, 23, 42);
      pdf.rect(margin + 5, yPos, contentWidth - 5, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('PROJECTS & ACHIEVEMENTS', margin + 10, yPos + 5.5);
      yPos += 12;

      const projects = [
        {
          title: 'Academic Project',
          description: `Completed coursework project related to ${form_data.stream_branch || 'domain studies'} demonstrating practical application of theoretical knowledge.`
        },
        {
          title: 'Self-Learning Initiative',
          description: `Actively pursuing online certifications and courses in ${form_data.skills[0] || 'relevant technologies'} to stay updated with industry trends.`
        }
      ];

      projects.forEach((project) => {
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(15, 23, 42);
        pdf.setFontSize(10);
        pdf.text('• ' + project.title, margin + 5, yPos);
        yPos += 5;
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(60, 60, 60);
        pdf.setFontSize(9);
        const projLines = pdf.splitTextToSize(project.description, contentWidth - 15);
        pdf.text(projLines, margin + 10, yPos);
        yPos += projLines.length * 4 + 5;
      });

      // ==================== PERSONAL DETAILS ====================
      yPos += 5;
      pdf.setFillColor(15, 23, 42);
      pdf.rect(margin + 5, yPos, contentWidth - 5, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('PERSONAL DETAILS', margin + 10, yPos + 5.5);
      yPos += 12;

      pdf.setFontSize(9);
      pdf.setTextColor(60, 60, 60);
      pdf.setFont('helvetica', 'normal');

      const personalDetails = [
        ['Full Name', resume_data.personal.name],
        ['Email', resume_data.personal.email],
        ['Phone', resume_data.personal.phone],
        ['Location', resume_data.personal.location],
        ['Languages', 'English, Hindi']
      ];

      personalDetails.forEach((detail) => {
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(100, 100, 100);
        pdf.text(detail[0] + ':', margin + 5, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(15, 23, 42);
        pdf.text(detail[1], margin + 35, yPos);
        yPos += 6;
      });

      // ==================== DECLARATION ====================
      yPos += 10;
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'italic');
      pdf.setTextColor(100, 100, 100);
      pdf.text('Declaration: I hereby declare that the information provided above is true to the best of my knowledge.', margin + 5, yPos);
      
      yPos += 15;
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(15, 23, 42);
      pdf.text(resume_data.personal.name, margin + 5, yPos);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      pdf.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, pageWidth - margin - 30, yPos);

      // Footer
      pdf.setFontSize(7);
      pdf.setTextColor(150, 150, 150);
      pdf.text('Resume generated by CAREERMAPINDIA | www.careermapindia.com', pageWidth / 2, pageHeight - 8, { align: 'center' });

      pdf.save(`Resume_${resume_data.personal.name.replace(/\s+/g, '_')}.pdf`);
      toast.success("Professional Resume PDF downloaded!");
    } catch (error) {
      console.error("Resume PDF error:", error);
      toast.error("Failed to generate resume");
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
              <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-green-600" />
              </div>
              <div>
                <h1 className="font-heading text-xl font-semibold text-primary">
                  Congratulations, {form_data.name}!
                </h1>
                <p className="text-muted-foreground">
                  Your personalized 5-page career plan & professional resume are ready!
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
              className="w-full h-20 rounded-2xl bg-primary text-white hover:bg-primary/90 text-lg font-medium shadow-lg shadow-primary/20 active:scale-95 transition-transform flex-col"
            >
              <Download className="w-6 h-6 mb-1" />
              <span>Download 5-Page Career Plan</span>
              <span className="text-xs opacity-80">Comprehensive roadmap & insights</span>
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
              className="w-full h-20 rounded-2xl bg-secondary text-primary hover:bg-secondary/90 text-lg font-medium shadow-lg shadow-secondary/20 active:scale-95 transition-transform flex-col"
            >
              <FileText className="w-6 h-6 mb-1" />
              <span>Download Professional Resume</span>
              <span className="text-xs opacity-80">ATS-friendly format</span>
            </Button>
          </motion.div>
        </div>

        {/* What's Included */}
        <Card className="p-6 mb-8 bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
          <h3 className="font-heading font-semibold text-primary mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-600" />
            What's Included in Your Career Plan (5 Pages)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            {[
              "Page 1: Executive Summary & Profile Analysis",
              "Page 2-3: Detailed Career Paths with Salaries",
              "Page 4: 30-Day Action Plan with Daily Tasks",
              "Page 5: Industry Insights & Learning Resources",
              "Salary Benchmarks for 2025",
              "Top Hiring Companies List",
              "AI-Powered Personalized Insights"
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                <span>{item}</span>
              </div>
            ))}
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
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Briefcase className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-heading text-lg font-semibold text-primary">
                          {career.title}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Time to first earning: {career.time_to_earning}
                        </p>
                      </div>
                    </div>
                    {index === 0 && (
                      <Badge className="bg-secondary text-primary">Top Match</Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <IndianRupee className="w-4 h-4 text-green-600" />
                      <div>
                        <p className="text-xs text-muted-foreground">Entry Salary</p>
                        <p className="font-semibold text-green-600">{career.entry_income}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-blue-600" />
                      <div>
                        <p className="text-xs text-muted-foreground">Growth Potential</p>
                        <p className="font-semibold text-blue-600">{career.growth_potential}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-orange-600" />
                      <div>
                        <p className="text-xs text-muted-foreground">Growth Path</p>
                        <p className="text-sm">{career.growth_path}</p>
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

            {/* AI Suggestions */}
            {career_results.ai_suggestions && (
              <Card className="p-6 bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <h3 className="font-heading font-semibold text-primary">
                    AI-Powered Suggestions
                  </h3>
                </div>
                <p className="text-foreground whitespace-pre-line">
                  {career_results.ai_suggestions}
                </p>
              </Card>
            )}
          </TabsContent>

          {/* 30-Day Checklist Tab */}
          <TabsContent value="checklist">
            <Card className="p-6">
              <h3 className="font-heading text-lg font-semibold text-primary mb-6">
                Your 30-Day Action Plan
              </h3>
              <div className="space-y-4">
                {career_results.checklist.map((item, index) => (
                  <motion.div
                    key={item.day}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <div className="w-16 h-10 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-medium text-sm">Day {item.day}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-foreground">{item.action}</p>
                    </div>
                    <div className="w-6 h-6 rounded-full border-2 border-muted-foreground/30 flex-shrink-0" />
                  </motion.div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Resume Preview Tab */}
          <TabsContent value="resume">
            <Card className="p-6">
              <div className="bg-white border rounded-lg p-8 max-w-2xl mx-auto shadow-lg">
                {/* Left accent bar */}
                <div className="relative">
                  <div className="absolute left-0 top-0 bottom-0 w-2 bg-primary rounded-l" />
                  
                  {/* Resume Header */}
                  <div className="pl-6 border-b pb-4 mb-6">
                    <h2 className="font-heading text-2xl font-bold text-primary uppercase tracking-wide">
                      {resume_data.personal.name}
                    </h2>
                    <p className="text-lg text-muted-foreground mt-1">
                      {resume_data.target_roles[0] || 'Professional'}
                    </p>
                    <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
                      <span>📧 {resume_data.personal.email}</span>
                      <span>📱 {resume_data.personal.phone}</span>
                      <span>📍 {resume_data.personal.location}</span>
                    </div>
                  </div>

                  {/* Professional Summary */}
                  <div className="pl-6 mb-6">
                    <h3 className="font-heading font-semibold text-primary uppercase tracking-wider text-sm mb-2 bg-primary/10 inline-block px-3 py-1 rounded">
                      Professional Summary
                    </h3>
                    <p className="text-sm text-foreground mt-2 leading-relaxed">
                      Results-driven {form_data.highest_education} graduate with expertise in {form_data.skills.slice(0, 3).join(', ')}. 
                      Seeking challenging opportunities in {resume_data.target_roles[0] || 'relevant field'} to leverage skills and contribute to organizational growth.
                    </p>
                  </div>

                  {/* Education */}
                  <div className="pl-6 mb-6">
                    <h3 className="font-heading font-semibold text-primary uppercase tracking-wider text-sm mb-2 bg-primary/10 inline-block px-3 py-1 rounded">
                      Education
                    </h3>
                    <div className="text-sm mt-2">
                      <p className="font-semibold text-foreground">{resume_data.education.degree}</p>
                      <p className="text-muted-foreground">Specialization: {resume_data.education.stream}</p>
                      <p className="text-muted-foreground">Status: {resume_data.education.year}</p>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="pl-6 mb-6">
                    <h3 className="font-heading font-semibold text-primary uppercase tracking-wider text-sm mb-2 bg-primary/10 inline-block px-3 py-1 rounded">
                      Technical Skills
                    </h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {(Array.isArray(resume_data.skills) ? resume_data.skills : (resume_data.skills?.all || [])).map((skill) => (
                        <Badge key={skill} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Target Roles */}
                  <div className="pl-6 mb-6">
                    <h3 className="font-heading font-semibold text-primary uppercase tracking-wider text-sm mb-2 bg-primary/10 inline-block px-3 py-1 rounded">
                      Target Roles
                    </h3>
                    <ul className="text-sm list-none mt-2 space-y-1">
                      {resume_data.target_roles.map((role, i) => (
                        <li key={role} className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-secondary text-primary text-xs flex items-center justify-center font-bold">{i + 1}</span>
                          {role}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Interests */}
                  {resume_data.interests.length > 0 && (
                    <div className="pl-6">
                      <h3 className="font-heading font-semibold text-primary uppercase tracking-wider text-sm mb-2 bg-primary/10 inline-block px-3 py-1 rounded">
                        Areas of Interest
                      </h3>
                      <p className="text-sm mt-2">{resume_data.interests.join(' • ')}</p>
                    </div>
                  )}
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
          <h3 className="font-heading font-semibold text-primary mb-2">
            Found this helpful?
          </h3>
          <p className="text-muted-foreground mb-4">
            Share CAREERMAPINDIA with friends who need career guidance
          </p>
          <Button variant="outline" className="rounded-full">
            <Share2 className="w-4 h-4 mr-2" />
            Share with Friends
          </Button>
        </Card>
      </main>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border mt-12">
        <div className="max-w-5xl mx-auto text-center text-sm text-muted-foreground">
          <p>© 2025 CAREERMAPINDIA. From Education to Earning.</p>
        </div>
      </footer>
    </div>
  );
}
