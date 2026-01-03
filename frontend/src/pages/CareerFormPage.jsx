import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { 
  ArrowLeft, 
  ArrowRight, 
  User, 
  GraduationCap, 
  Sparkles,
  Target,
  MapPin,
  Loader2,
  TrendingUp
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const STEPS = [
  { id: 1, title: "Personal Info", icon: User },
  { id: 2, title: "Education", icon: GraduationCap },
  { id: 3, title: "Skills & Interests", icon: Sparkles },
  { id: 4, title: "Preferences", icon: Target }
];

export default function CareerFormPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [options, setOptions] = useState(null);
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    age: "",
    highest_education: "",
    stream_branch: "",
    college_name: "",
    college_location: "",
    current_year: "",
    passing_year: "",
    subjects_studied: [],
    skills: [],
    interests: [],
    location_tier: "",
    time_available: "",
    financial_pressure: "",
    career_goal: ""
  });

  useEffect(() => {
    fetchOptions();
  }, []);

  const fetchOptions = async () => {
    try {
      const response = await axios.get(`${API}/options/education`);
      setOptions(response.data);
    } catch (error) {
      console.error("Failed to fetch options:", error);
      // Fallback options
      setOptions({
        highest_education: [
          "12th Pass (HSC)", "Diploma", "ITI", "Bachelor's Degree",
          "BTech / BE", "MBBS / Medical", "BBA / BCom", "BA / BSc", "Master's Degree", "Other"
        ],
        streams: {
          "BTech / BE": ["Computer Science (CSE)", "Electronics (ECE)", "Mechanical", "Civil", "Electrical", "IT", "Other"],
          "MBBS / Medical": ["MBBS", "BDS", "BAMS", "BHMS", "Nursing", "Pharmacy", "Physiotherapy", "Other"],
          "Bachelor's Degree": ["Science", "Commerce", "Arts", "Other"],
          "BBA / BCom": ["Finance", "Marketing", "HR", "Accounting", "General"],
          "Diploma": ["Mechanical", "Electrical", "Civil", "Computer", "Electronics", "Other"],
          "ITI": ["Electrician", "Fitter", "Welder", "Mechanic", "Computer Operator", "Other"]
        },
        skills: [
          "Python", "Java", "JavaScript", "HTML/CSS", "React", "SQL",
          "Excel", "Tally", "Data Analysis", "Machine Learning",
          "Communication", "Leadership", "Problem Solving",
          "AutoCAD", "Photoshop", "Video Editing",
          "Digital Marketing", "Content Writing", "Sales",
          "Accounting", "Finance", "Banking Operations"
        ],
        interests: [
          "Technology", "Business", "Healthcare", "Education",
          "Finance", "Marketing", "Design", "Writing",
          "Research", "Management", "Entrepreneurship",
          "Social Work", "Government Jobs", "Freelancing"
        ]
      });
    }
  };

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleArrayItem = (field, item) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter(i => i !== item)
        : [...prev[field], item]
    }));
  };

  const validateStep = () => {
    switch (currentStep) {
      case 1:
        if (!formData.name || !formData.email || !formData.age) {
          toast.error("Please fill in all required fields");
          return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          toast.error("Please enter a valid email address");
          return false;
        }
        return true;
      case 2:
        if (!formData.highest_education || !formData.current_year || !formData.college_name) {
          toast.error("Please fill education details including college name");
          return false;
        }
        return true;
      case 3:
        if (formData.skills.length === 0) {
          toast.error("Please select at least one skill");
          return false;
        }
        return true;
      case 4:
        if (!formData.location_tier || !formData.time_available || !formData.career_goal) {
          toast.error("Please complete all preferences");
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep()) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;

    setIsLoading(true);
    try {
      const response = await axios.post(`${API}/career/submit`, {
        ...formData,
        age: parseInt(formData.age)
      });

      if (response.data.success) {
        toast.success("Career analysis complete!");
        navigate(`/payment/${response.data.submission_id}`);
      }
    } catch (error) {
      console.error("Submit error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const progress = (currentStep / 4) * 100;

  const getStreamOptions = () => {
    if (!options || !formData.highest_education) return [];
    return options.streams[formData.highest_education] || [];
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <button 
              onClick={() => currentStep > 1 ? prevStep() : navigate("/")}
              className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
              data-testid="back-btn"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline">Back</span>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <span className="font-heading font-bold text-primary">CAREERMAPINDIA</span>
            </div>
            <div className="w-16" />
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </header>

      {/* Step Indicators */}
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex justify-between">
          {STEPS.map((step) => (
            <div 
              key={step.id}
              className={`flex flex-col items-center gap-2 ${
                step.id === currentStep ? 'text-primary' : 
                step.id < currentStep ? 'text-green-600' : 'text-muted-foreground'
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                step.id === currentStep ? 'bg-primary text-white' :
                step.id < currentStep ? 'bg-green-100 text-green-600' : 'bg-muted'
              }`}>
                <step.icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium hidden sm:block">{step.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Form Content */}
      <main className="max-w-3xl mx-auto px-4 pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="p-6 md:p-8">
              {/* Step 1: Personal Info */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-heading text-2xl font-semibold text-primary mb-2">
                      Let's start with your basics
                    </h2>
                    <p className="text-muted-foreground">
                      Tell us a little about yourself
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        data-testid="input-name"
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={(e) => updateFormData("name", e.target.value)}
                        className="mt-1.5"
                      />
                    </div>

                    <div>
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        data-testid="input-email"
                        placeholder="your.email@example.com"
                        value={formData.email}
                        onChange={(e) => updateFormData("email", e.target.value)}
                        className="mt-1.5"
                      />
                    </div>

                    <div>
                      <Label htmlFor="phone">Phone Number (Optional)</Label>
                      <Input
                        id="phone"
                        data-testid="input-phone"
                        placeholder="10-digit mobile number"
                        value={formData.phone}
                        onChange={(e) => updateFormData("phone", e.target.value)}
                        className="mt-1.5"
                      />
                    </div>

                    <div>
                      <Label htmlFor="age">Age *</Label>
                      <Input
                        id="age"
                        type="number"
                        data-testid="input-age"
                        placeholder="Your age"
                        min="15"
                        max="60"
                        value={formData.age}
                        onChange={(e) => updateFormData("age", e.target.value)}
                        className="mt-1.5"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Education */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-heading text-2xl font-semibold text-primary mb-2">
                      Your Educational Background
                    </h2>
                    <p className="text-muted-foreground">
                      This helps us map the right career paths
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label>Highest Education *</Label>
                      <Select
                        value={formData.highest_education}
                        onValueChange={(value) => {
                          updateFormData("highest_education", value);
                          updateFormData("stream_branch", "");
                        }}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="select-education">
                          <SelectValue placeholder="Select your education level" />
                        </SelectTrigger>
                        <SelectContent>
                          {options?.highest_education?.map((edu) => (
                            <SelectItem key={edu} value={edu}>{edu}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {getStreamOptions().length > 0 && (
                      <div>
                        <Label>Stream / Branch</Label>
                        <Select
                          value={formData.stream_branch}
                          onValueChange={(value) => updateFormData("stream_branch", value)}
                        >
                          <SelectTrigger className="mt-1.5" data-testid="select-stream">
                            <SelectValue placeholder="Select your stream/branch" />
                          </SelectTrigger>
                          <SelectContent>
                            {getStreamOptions().map((stream) => (
                              <SelectItem key={stream} value={stream}>{stream}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div>
                      <Label>Current Status *</Label>
                      <Select
                        value={formData.current_year}
                        onValueChange={(value) => updateFormData("current_year", value)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="select-year">
                          <SelectValue placeholder="Select your current status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1st Year">1st Year</SelectItem>
                          <SelectItem value="2nd Year">2nd Year</SelectItem>
                          <SelectItem value="3rd Year">3rd Year</SelectItem>
                          <SelectItem value="Final Year">Final Year</SelectItem>
                          <SelectItem value="Passed Out">Passed Out / Completed</SelectItem>
                          <SelectItem value="Gap Year">Gap Year</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="college_name">College / Institution Name *</Label>
                      <Input
                        id="college_name"
                        data-testid="input-college-name"
                        placeholder="e.g., IIT Delhi, Delhi University, Anna University"
                        value={formData.college_name}
                        onChange={(e) => updateFormData("college_name", e.target.value)}
                        className="mt-1.5"
                      />
                    </div>

                    <div>
                      <Label htmlFor="college_location">College Location</Label>
                      <Input
                        id="college_location"
                        data-testid="input-college-location"
                        placeholder="e.g., New Delhi, Mumbai, Chennai"
                        value={formData.college_location}
                        onChange={(e) => updateFormData("college_location", e.target.value)}
                        className="mt-1.5"
                      />
                    </div>

                    <div>
                      <Label htmlFor="passing_year">Year of Passing / Expected</Label>
                      <Input
                        id="passing_year"
                        data-testid="input-passing-year"
                        placeholder="e.g., 2024, 2025"
                        value={formData.passing_year}
                        onChange={(e) => updateFormData("passing_year", e.target.value)}
                        className="mt-1.5"
                      />
                    </div>

                    <div>
                      <Label>Key Subjects Studied (Optional)</Label>
                      <Input
                        data-testid="input-subjects"
                        placeholder="e.g., Mathematics, Physics, Accounts"
                        value={formData.subjects_studied.join(", ")}
                        onChange={(e) => updateFormData("subjects_studied", 
                          e.target.value.split(",").map(s => s.trim()).filter(Boolean)
                        )}
                        className="mt-1.5"
                      />
                      <p className="text-xs text-muted-foreground mt-1">Separate with commas</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Skills & Interests */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-heading text-2xl font-semibold text-primary mb-2">
                      Your Skills & Interests
                    </h2>
                    <p className="text-muted-foreground">
                      Select all that apply to you
                    </p>
                  </div>

                  <div>
                    <Label className="text-base font-semibold">Skills *</Label>
                    <p className="text-sm text-muted-foreground mb-3">
                      Select skills you have or are learning
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {options?.skills?.map((skill) => (
                        <label
                          key={skill}
                          className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                            formData.skills.includes(skill)
                              ? 'border-primary bg-primary/5'
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <Checkbox
                            data-testid={`skill-${skill.toLowerCase().replace(/\s+/g, '-')}`}
                            checked={formData.skills.includes(skill)}
                            onCheckedChange={() => toggleArrayItem("skills", skill)}
                          />
                          <span className="text-sm">{skill}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label className="text-base font-semibold">Interests</Label>
                    <p className="text-sm text-muted-foreground mb-3">
                      What areas excite you?
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {options?.interests?.map((interest) => (
                        <label
                          key={interest}
                          className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                            formData.interests.includes(interest)
                              ? 'border-secondary bg-secondary/10'
                              : 'border-border hover:border-secondary/50'
                          }`}
                        >
                          <Checkbox
                            data-testid={`interest-${interest.toLowerCase().replace(/\s+/g, '-')}`}
                            checked={formData.interests.includes(interest)}
                            onCheckedChange={() => toggleArrayItem("interests", interest)}
                          />
                          <span className="text-sm">{interest}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Preferences */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-heading text-2xl font-semibold text-primary mb-2">
                      Your Preferences
                    </h2>
                    <p className="text-muted-foreground">
                      Help us customize recommendations for you
                    </p>
                  </div>

                  <div>
                    <Label className="text-base font-semibold flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Location Type *
                    </Label>
                    <RadioGroup
                      value={formData.location_tier}
                      onValueChange={(value) => updateFormData("location_tier", value)}
                      className="mt-3 space-y-2"
                    >
                      {[
                        { value: "Tier-1", label: "Tier-1 City", desc: "Mumbai, Delhi, Bangalore, etc." },
                        { value: "Tier-2", label: "Tier-2 City", desc: "Pune, Jaipur, Ahmedabad, etc." },
                        { value: "Tier-3", label: "Tier-3 / Small Town", desc: "Smaller cities and towns" }
                      ].map((option) => (
                        <label 
                          key={option.value}
                          className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                            formData.location_tier === option.value
                              ? 'border-primary bg-primary/5'
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <RadioGroupItem value={option.value} data-testid={`location-${option.value.toLowerCase()}`} />
                          <div>
                            <div className="font-medium">{option.label}</div>
                            <div className="text-sm text-muted-foreground">{option.desc}</div>
                          </div>
                        </label>
                      ))}
                    </RadioGroup>
                  </div>

                  <div>
                    <Label className="text-base font-semibold">Time Available for Learning *</Label>
                    <RadioGroup
                      value={formData.time_available}
                      onValueChange={(value) => updateFormData("time_available", value)}
                      className="mt-3 space-y-2"
                    >
                      {[
                        { value: "1-2 hrs", label: "1-2 hours/day" },
                        { value: "2-3 hrs", label: "2-3 hours/day" },
                        { value: "4+ hrs", label: "4+ hours/day (Full-time learner)" }
                      ].map((option) => (
                        <label 
                          key={option.value}
                          className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                            formData.time_available === option.value
                              ? 'border-primary bg-primary/5'
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <RadioGroupItem value={option.value} data-testid={`time-${option.value.replace(/\s+/g, '-').toLowerCase()}`} />
                          <span>{option.label}</span>
                        </label>
                      ))}
                    </RadioGroup>
                  </div>

                  <div>
                    <Label className="text-base font-semibold">Financial Pressure</Label>
                    <RadioGroup
                      value={formData.financial_pressure}
                      onValueChange={(value) => updateFormData("financial_pressure", value)}
                      className="mt-3 flex gap-4 flex-wrap"
                    >
                      {["Low", "Medium", "High"].map((level) => (
                        <label 
                          key={level}
                          className={`flex items-center gap-2 px-4 py-2 rounded-full border cursor-pointer transition-colors ${
                            formData.financial_pressure === level
                              ? 'border-primary bg-primary text-white'
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <RadioGroupItem value={level} className="sr-only" data-testid={`pressure-${level.toLowerCase()}`} />
                          <span>{level}</span>
                        </label>
                      ))}
                    </RadioGroup>
                  </div>

                  <div>
                    <Label className="text-base font-semibold">Career Goal *</Label>
                    <RadioGroup
                      value={formData.career_goal}
                      onValueChange={(value) => updateFormData("career_goal", value)}
                      className="mt-3 space-y-2"
                    >
                      {[
                        { value: "job", label: "Get a Job", icon: "💼" },
                        { value: "freelancing", label: "Start Freelancing", icon: "🏠" },
                        { value: "business", label: "Start a Business", icon: "🚀" },
                        { value: "higher_studies", label: "Higher Studies", icon: "📚" },
                        { value: "career_switch", label: "Career Switch", icon: "🔄" }
                      ].map((option) => (
                        <label 
                          key={option.value}
                          className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                            formData.career_goal === option.value
                              ? 'border-primary bg-primary/5'
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <RadioGroupItem value={option.value} data-testid={`goal-${option.value}`} />
                          <span className="text-xl">{option.icon}</span>
                          <span className="font-medium">{option.label}</span>
                        </label>
                      ))}
                    </RadioGroup>
                  </div>
                </div>
              )}
            </Card>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Fixed Bottom Actions */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border p-4">
        <div className="max-w-3xl mx-auto flex gap-4">
          {currentStep > 1 && (
            <Button
              variant="outline"
              onClick={prevStep}
              className="flex-1 h-12"
              data-testid="prev-step-btn"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>
          )}
          
          {currentStep < 4 ? (
            <Button
              onClick={nextStep}
              className="flex-1 h-12 bg-primary text-white"
              data-testid="next-step-btn"
            >
              Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={isLoading}
              className="flex-1 h-12 bg-secondary text-primary hover:bg-secondary/90"
              data-testid="submit-btn"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  Get My Career Plan
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
