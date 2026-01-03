import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  GraduationCap, 
  Briefcase, 
  TrendingUp, 
  IndianRupee,
  CheckCircle2,
  ArrowRight,
  FileText,
  Users,
  Target,
  Sparkles
} from "lucide-react";
import { motion } from "framer-motion";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.1 } }
};

export default function LandingPage() {
  const navigate = useNavigate();

  const targetAudience = [
    { icon: GraduationCap, label: "12th Pass Students", desc: "Confused about what's next?" },
    { icon: Briefcase, label: "BTech / Engineering", desc: "Which career suits your branch?" },
    { icon: Target, label: "Medical & Allied", desc: "MBBS, Nursing, Pharmacy paths" },
    { icon: Users, label: "Diploma / ITI", desc: "Practical career options" },
    { icon: TrendingUp, label: "Career Switchers", desc: "0-3 years experience" }
  ];

  const howItWorks = [
    { step: "01", title: "Share Your Profile", desc: "Tell us about your education, skills, and interests" },
    { step: "02", title: "Get Career Paths", desc: "AI-powered matching to realistic Indian careers" },
    { step: "03", title: "Download Your Plan", desc: "Career Plan PDF + Ready Resume" }
  ];

  const features = [
    { icon: Target, title: "Realistic Careers", desc: "Based on Indian job market data, not dreams" },
    { icon: IndianRupee, title: "Income Clarity", desc: "Know expected salaries before you start" },
    { icon: FileText, title: "Ready Resume", desc: "ATS-friendly, skill-focused resume" },
    { icon: CheckCircle2, title: "30-Day Plan", desc: "Step-by-step action checklist" }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading font-bold text-xl text-primary">CAREERMAPINDIA</span>
          </div>
          <Button 
            data-testid="header-cta-btn"
            onClick={() => navigate("/career-form")}
            className="rounded-full bg-secondary text-primary hover:bg-secondary/90 font-medium"
          >
            Get Started
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div 
              className="lg:col-span-7"
              initial="initial"
              animate="animate"
              variants={staggerContainer}
            >
              <motion.div variants={fadeInUp} className="mb-6">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/20 text-primary text-sm font-medium">
                  <Sparkles className="w-4 h-4" />
                  From Education to Earning
                </span>
              </motion.div>
              
              <motion.h1 
                variants={fadeInUp}
                className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] text-primary mb-6"
              >
                Confused About Your{" "}
                <span className="text-secondary">Career?</span>
              </motion.h1>
              
              <motion.p 
                variants={fadeInUp}
                className="text-lg md:text-xl leading-relaxed text-muted-foreground mb-8 max-w-xl"
              >
                Get a clear career plan + professional resume for just{" "}
                <span className="font-semibold text-primary">₹199</span>. 
                No guesswork. Real Indian job market data.
              </motion.p>
              
              <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4">
                <Button 
                  data-testid="hero-cta-btn"
                  size="lg"
                  onClick={() => navigate("/career-form")}
                  className="h-14 px-8 rounded-full bg-primary text-white hover:bg-primary/90 font-medium text-lg shadow-lg shadow-primary/20 active:scale-95 transition-transform"
                >
                  Start Career Mapping
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span>One-time payment • Instant delivery</span>
                </div>
              </motion.div>
            </motion.div>

            <motion.div 
              className="lg:col-span-5"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-secondary/20 to-primary/10 rounded-3xl blur-2xl" />
                <img 
                  src="https://images.pexels.com/photos/7616700/pexels-photo-7616700.jpeg"
                  alt="Indian student looking forward with optimism"
                  className="relative rounded-2xl shadow-2xl w-full object-cover aspect-[4/5]"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Who It's For */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-heading text-3xl md:text-4xl font-semibold text-primary mb-4">
              Who Is This For?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Whether you're fresh out of school or looking for a career change, we've got you covered.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {targetAudience.map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-6 h-full hover:border-primary/20 transition-colors bg-background">
                  <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center mb-4">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-heading font-semibold text-primary mb-2">{item.label}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* The Problem */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-heading text-3xl md:text-4xl font-semibold text-primary mb-6">
                The Real Problem
              </h2>
              <div className="space-y-4">
                <p className="text-lg text-muted-foreground">
                  Most students struggle because:
                </p>
                <ul className="space-y-3">
                  {[
                    "Education doesn't automatically translate to income",
                    "No clear roadmap from degree to job",
                    "Generic advice doesn't work for everyone",
                    "Parents & students make decisions based on assumptions"
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-destructive text-sm">✕</span>
                      </span>
                      <span className="text-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="relative">
              <img 
                src="https://images.pexels.com/photos/5119601/pexels-photo-5119601.jpeg"
                alt="Happy Indian parents with their child"
                className="rounded-2xl shadow-xl w-full object-cover aspect-video"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-primary text-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-heading text-3xl md:text-4xl font-semibold mb-4">
              How It Works
            </h2>
            <p className="text-lg text-white/70">
              Three simple steps to career clarity
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {howItWorks.map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="relative"
              >
                <div className="text-7xl font-heading font-bold text-white/10 absolute -top-4 left-0">
                  {item.step}
                </div>
                <div className="relative pt-12">
                  <h3 className="font-heading text-xl font-semibold mb-3">{item.title}</h3>
                  <p className="text-white/70">{item.desc}</p>
                </div>
                {index < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                    <ArrowRight className="w-8 h-8 text-white/30" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-heading text-3xl md:text-4xl font-semibold text-primary mb-4">
              What You Get
            </h2>
            <p className="text-lg text-muted-foreground">
              Everything you need to start your career journey
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-8 h-full border-border/40 hover:border-secondary/50 hover:shadow-lg transition-all">
                  <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center mb-6">
                    <feature.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="font-heading text-xl font-semibold text-primary mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <Card className="p-8 md:p-12 rounded-3xl bg-white border border-border shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              
              <div className="relative">
                <div className="text-center mb-8">
                  <span className="inline-block px-4 py-1 rounded-full bg-secondary/20 text-primary text-sm font-medium mb-4">
                    One-Time Payment
                  </span>
                  <div className="flex items-baseline justify-center gap-2">
                    <span className="text-5xl md:text-6xl font-heading font-bold text-primary">₹199</span>
                    <span className="text-muted-foreground">only</span>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  {[
                    "Personalized Career Plan PDF",
                    "Professional Resume PDF",
                    "3-5 Realistic Career Options",
                    "Income Estimates (Entry + Growth)",
                    "30-Day Action Checklist",
                    "AI-Powered Recommendations"
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <span className="text-foreground">{item}</span>
                    </div>
                  ))}
                </div>

                <Button 
                  data-testid="pricing-cta-btn"
                  size="lg"
                  onClick={() => navigate("/career-form")}
                  className="w-full h-14 rounded-full bg-primary text-white hover:bg-primary/90 font-medium text-lg shadow-lg shadow-primary/20 active:scale-95 transition-transform"
                >
                  Get Your Career Plan Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>

                <p className="text-center text-sm text-muted-foreground mt-4">
                  Instant delivery after payment • Secure checkout
                </p>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Trust Message */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-3 mb-6">
            <img 
              src="https://images.pexels.com/photos/4307817/pexels-photo-4307817.jpeg"
              alt="Indian professional"
              className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-lg"
            />
            <img 
              src="https://images.pexels.com/photos/5119601/pexels-photo-5119601.jpeg"
              alt="Happy family"
              className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-lg -ml-4"
            />
          </div>
          <h2 className="font-heading text-2xl md:text-3xl font-semibold text-primary mb-4">
            A Message for Parents
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            We understand your concern for your child's future. CAREERMAPINDIA provides realistic, 
            data-driven career guidance based on the actual Indian job market. No false promises, 
            no exaggerated salaries — just practical paths to success.
          </p>
          <Button 
            data-testid="parent-cta-btn"
            size="lg"
            onClick={() => navigate("/career-form")}
            className="h-12 px-8 rounded-full bg-secondary text-primary hover:bg-secondary/90 font-medium active:scale-95 transition-transform"
          >
            Help Your Child Start Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-border">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading font-bold text-primary">CAREERMAPINDIA</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2025 CAREERMAPINDIA. From Education to Earning.
          </p>
        </div>
      </footer>
    </div>
  );
}
