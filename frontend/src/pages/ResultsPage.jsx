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

  const generateCareerPDF = async () => {
    if (!submission) return;
    setIsGeneratingPDF(true);

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const margin = 20;
      let yPos = 20;

      // Header
      pdf.setFillColor(15, 23, 42);
      pdf.rect(0, 0, pageWidth, 40, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(24);
      pdf.setFont('helvetica', 'bold');
      pdf.text('CAREERMAPINDIA', margin, 25);
      pdf.setFontSize(10);
      pdf.text('Your Personalized Career Plan', margin, 33);

      yPos = 55;
      pdf.setTextColor(15, 23, 42);

      // Personal Info
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`Career Plan for ${submission.form_data.name}`, margin, yPos);
      yPos += 10;
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      pdf.text(`Education: ${submission.form_data.highest_education} - ${submission.form_data.stream_branch}`, margin, yPos);
      yPos += 6;
      pdf.text(`Location: ${submission.form_data.location_tier} City`, margin, yPos);
      yPos += 6;
      pdf.text(`Career Goal: ${submission.form_data.career_goal}`, margin, yPos);
      yPos += 15;

      // Career Paths
      pdf.setTextColor(15, 23, 42);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Recommended Career Paths', margin, yPos);
      yPos += 10;

      submission.career_results.careers.forEach((career, index) => {
        if (yPos > 250) {
          pdf.addPage();
          yPos = 20;
        }

        // Career box
        pdf.setFillColor(250, 250, 249);
        pdf.rect(margin, yPos - 2, pageWidth - 2 * margin, 35, 'F');
        
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(15, 23, 42);
        pdf.text(`${index + 1}. ${career.title}`, margin + 5, yPos + 6);
        
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(100, 100, 100);
        pdf.text(`Entry Salary: ${career.entry_income}`, margin + 5, yPos + 14);
        pdf.text(`Growth: ${career.growth_potential}`, margin + 5, yPos + 20);
        pdf.text(`Time to Earning: ${career.time_to_earning}`, margin + 5, yPos + 26);
        
        yPos += 40;
      });

      // 30-Day Checklist
      if (yPos > 200) {
        pdf.addPage();
        yPos = 20;
      }

      yPos += 10;
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(15, 23, 42);
      pdf.text('30-Day Action Checklist', margin, yPos);
      yPos += 10;

      submission.career_results.checklist.forEach((item) => {
        if (yPos > 270) {
          pdf.addPage();
          yPos = 20;
        }

        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.text(`Day ${item.day}:`, margin, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.text(item.action, margin + 25, yPos);
        yPos += 8;
      });

      // AI Suggestions if available
      if (submission.career_results.ai_suggestions) {
        if (yPos > 200) {
          pdf.addPage();
          yPos = 20;
        }

        yPos += 10;
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('AI-Powered Additional Suggestions', margin, yPos);
        yPos += 8;

        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        const suggestions = pdf.splitTextToSize(submission.career_results.ai_suggestions, pageWidth - 2 * margin);
        pdf.text(suggestions, margin, yPos);
      }

      // Footer
      pdf.setFontSize(8);
      pdf.setTextColor(150, 150, 150);
      pdf.text('Generated by CAREERMAPINDIA | www.careermapindia.com', margin, 285);

      pdf.save(`CareerPlan_${submission.form_data.name.replace(/\s+/g, '_')}.pdf`);
      toast.success("Career Plan PDF downloaded!");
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
      const margin = 20;
      let yPos = 20;

      const resume = submission.resume_data;

      // Name Header
      pdf.setFontSize(24);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(15, 23, 42);
      pdf.text(resume.personal.name.toUpperCase(), margin, yPos);
      yPos += 8;

      // Contact Info
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      pdf.text(`${resume.personal.email} | ${resume.personal.phone} | ${resume.personal.location}`, margin, yPos);
      yPos += 15;

      // Objective
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(15, 23, 42);
      pdf.text('OBJECTIVE', margin, yPos);
      yPos += 2;
      pdf.setLineWidth(0.5);
      pdf.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 6;

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      const objective = pdf.splitTextToSize(resume.objective, pageWidth - 2 * margin);
      pdf.text(objective, margin, yPos);
      yPos += objective.length * 5 + 10;

      // Education
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('EDUCATION', margin, yPos);
      yPos += 2;
      pdf.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 6;

      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`${resume.education.degree} - ${resume.education.stream}`, margin, yPos);
      yPos += 6;
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Status: ${resume.education.year}`, margin, yPos);
      yPos += 15;

      // Skills
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('SKILLS', margin, yPos);
      yPos += 2;
      pdf.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 6;

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      const skillsText = resume.skills.join(' • ');
      const skillsWrapped = pdf.splitTextToSize(skillsText, pageWidth - 2 * margin);
      pdf.text(skillsWrapped, margin, yPos);
      yPos += skillsWrapped.length * 5 + 10;

      // Target Roles
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('TARGET ROLES', margin, yPos);
      yPos += 2;
      pdf.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 6;

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      resume.target_roles.forEach((role, i) => {
        pdf.text(`• ${role}`, margin, yPos);
        yPos += 6;
      });
      yPos += 5;

      // Interests
      if (resume.interests.length > 0) {
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.text('INTERESTS', margin, yPos);
        yPos += 2;
        pdf.line(margin, yPos, pageWidth - margin, yPos);
        yPos += 6;

        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        pdf.text(resume.interests.join(' • '), margin, yPos);
      }

      // Footer
      pdf.setFontSize(8);
      pdf.setTextColor(150, 150, 150);
      pdf.text('Resume generated by CAREERMAPINDIA', margin, 285);

      pdf.save(`Resume_${resume.personal.name.replace(/\s+/g, '_')}.pdf`);
      toast.success("Resume PDF downloaded!");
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
                  Your personalized career plan is ready. Download your PDFs below.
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
              className="w-full h-16 rounded-2xl bg-primary text-white hover:bg-primary/90 text-lg font-medium shadow-lg shadow-primary/20 active:scale-95 transition-transform"
            >
              <Download className="w-6 h-6 mr-3" />
              Download Career Plan PDF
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
              className="w-full h-16 rounded-2xl bg-secondary text-primary hover:bg-secondary/90 text-lg font-medium shadow-lg shadow-secondary/20 active:scale-95 transition-transform"
            >
              <FileText className="w-6 h-6 mr-3" />
              Download Resume PDF
            </Button>
          </motion.div>
        </div>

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
              <div className="bg-white border rounded-lg p-8 max-w-2xl mx-auto">
                {/* Resume Header */}
                <div className="border-b pb-4 mb-6">
                  <h2 className="font-heading text-2xl font-bold text-primary uppercase">
                    {resume_data.personal.name}
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    {resume_data.personal.email} | {resume_data.personal.phone} | {resume_data.personal.location}
                  </p>
                </div>

                {/* Objective */}
                <div className="mb-6">
                  <h3 className="font-heading font-semibold text-primary uppercase tracking-wider text-sm mb-2">
                    Objective
                  </h3>
                  <p className="text-sm text-foreground">{resume_data.objective}</p>
                </div>

                {/* Education */}
                <div className="mb-6">
                  <h3 className="font-heading font-semibold text-primary uppercase tracking-wider text-sm mb-2">
                    Education
                  </h3>
                  <div className="text-sm">
                    <p className="font-medium">{resume_data.education.degree} - {resume_data.education.stream}</p>
                    <p className="text-muted-foreground">Status: {resume_data.education.year}</p>
                  </div>
                </div>

                {/* Skills */}
                <div className="mb-6">
                  <h3 className="font-heading font-semibold text-primary uppercase tracking-wider text-sm mb-2">
                    Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {resume_data.skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Target Roles */}
                <div className="mb-6">
                  <h3 className="font-heading font-semibold text-primary uppercase tracking-wider text-sm mb-2">
                    Target Roles
                  </h3>
                  <ul className="text-sm list-disc list-inside">
                    {resume_data.target_roles.map((role) => (
                      <li key={role}>{role}</li>
                    ))}
                  </ul>
                </div>

                {/* Interests */}
                {resume_data.interests.length > 0 && (
                  <div>
                    <h3 className="font-heading font-semibold text-primary uppercase tracking-wider text-sm mb-2">
                      Interests
                    </h3>
                    <p className="text-sm">{resume_data.interests.join(' • ')}</p>
                  </div>
                )}
              </div>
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
