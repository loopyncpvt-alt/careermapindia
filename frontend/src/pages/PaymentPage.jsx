import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { 
  Shield, 
  CheckCircle2, 
  Loader2,
  FileText,
  Target,
  IndianRupee,
  TrendingUp,
  Lock
} from "lucide-react";
import { motion } from "framer-motion";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function PaymentPage() {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [submission, setSubmission] = useState(null);

  useEffect(() => {
    fetchSubmission();
  }, [submissionId]);

  const fetchSubmission = async () => {
    try {
      const response = await axios.get(`${API}/career/submission/${submissionId}`);
      setSubmission(response.data);
      
      // If already paid, redirect to results
      if (response.data.payment_status === "completed") {
        navigate(`/results/${submissionId}`);
      }
    } catch (error) {
      console.error("Failed to fetch submission:", error);
      toast.error("Session expired. Please start again.");
      navigate("/career-form");
    }
  };

  const handlePayment = async () => {
    setIsLoading(true);
    try {
      // Create order
      const orderResponse = await axios.post(`${API}/payment/create-order`, {
        submission_id: submissionId,
        amount: 19900 // ₹199 in paise
      });

      const { order_id, amount, key_id, is_test } = orderResponse.data;

      // For test mode, simulate payment success
      if (is_test) {
        toast.info("Test mode: Simulating payment...");
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        await axios.post(`${API}/payment/mock-success?submission_id=${submissionId}`);
        toast.success("Payment successful!");
        navigate(`/results/${submissionId}`);
        return;
      }

      // Load Razorpay script
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);

      script.onload = () => {
        const options = {
          key: key_id,
          amount: amount,
          currency: "INR",
          name: "CAREERMAPINDIA",
          description: "Career Plan + Resume",
          order_id: order_id,
          handler: async function (response) {
            try {
              await axios.post(`${API}/payment/verify`, {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                submission_id: submissionId
              });
              toast.success("Payment successful!");
              navigate(`/results/${submissionId}`);
            } catch (error) {
              toast.error("Payment verification failed");
            }
          },
          prefill: {
            name: submission?.form_data?.name || "",
            email: submission?.form_data?.email || "",
            contact: submission?.form_data?.phone || ""
          },
          theme: {
            color: "#0f172a"
          }
        };

        const razorpay = new window.Razorpay(options);
        razorpay.open();
      };
    } catch (error) {
      console.error("Payment error:", error);
      toast.error("Payment initialization failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Skip payment for demo
  const handleSkipPayment = async () => {
    setIsLoading(true);
    try {
      await axios.post(`${API}/payment/mock-success?submission_id=${submissionId}`);
      toast.success("Demo access granted!");
      navigate(`/results/${submissionId}`);
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const deliverables = [
    { icon: Target, label: "3-5 Realistic Career Paths" },
    { icon: IndianRupee, label: "Income Estimates (Entry + Growth)" },
    { icon: FileText, label: "Professional Resume PDF" },
    { icon: CheckCircle2, label: "30-Day Action Checklist" }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading font-bold text-primary">CAREERMAPINDIA</span>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Success Message */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="font-heading text-2xl md:text-3xl font-semibold text-primary mb-2">
              Your Career Analysis is Ready!
            </h1>
            <p className="text-muted-foreground">
              Complete payment to unlock your personalized career plan
            </p>
          </div>

          {/* Preview Card */}
          {submission?.career_results && (
            <Card className="p-6 mb-6 bg-primary/5 border-primary/20">
              <h3 className="font-heading font-semibold text-primary mb-3">
                Preview: Top Career Match
              </h3>
              <div className="bg-white rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-lg">
                      {submission.career_results.careers?.[0]?.title || "Your Top Career"}
                    </h4>
                    <p className="text-muted-foreground text-sm">
                      Entry: {submission.career_results.careers?.[0]?.entry_income || "4-8 LPA"}
                    </p>
                  </div>
                  <div className="px-3 py-1 bg-secondary rounded-full text-sm font-medium">
                    Top Match
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
                  <span>+ {(submission.career_results.careers?.length || 3) - 1} more careers</span>
                  <span>•</span>
                  <span>Unlock full details below</span>
                </div>
              </div>
            </Card>
          )}

          {/* Payment Card */}
          <Card className="p-6 md:p-8">
            <div className="text-center mb-6">
              <div className="inline-block px-3 py-1 rounded-full bg-secondary/20 text-primary text-sm font-medium mb-3">
                One-Time Payment
              </div>
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-4xl md:text-5xl font-heading font-bold text-primary">₹199</span>
                <span className="text-muted-foreground">only</span>
              </div>
            </div>

            {/* Deliverables */}
            <div className="space-y-3 mb-8">
              {deliverables.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-secondary/20 flex items-center justify-center">
                    <item.icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-foreground">{item.label}</span>
                </div>
              ))}
            </div>

            {/* Payment Button */}
            <Button
              data-testid="pay-now-btn"
              size="lg"
              onClick={handlePayment}
              disabled={isLoading}
              className="w-full h-14 rounded-full bg-primary text-white hover:bg-primary/90 font-medium text-lg shadow-lg shadow-primary/20 active:scale-95 transition-transform mb-4"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5 mr-2" />
                  Pay ₹199 Securely
                </>
              )}
            </Button>

            {/* Demo Skip Button */}
            <Button
              data-testid="skip-payment-btn"
              variant="outline"
              size="lg"
              onClick={handleSkipPayment}
              disabled={isLoading}
              className="w-full h-12 rounded-full"
            >
              Skip Payment (Demo Mode)
            </Button>

            {/* Trust Badges */}
            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Instant Delivery</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Note */}
          <p className="text-center text-sm text-muted-foreground mt-6">
            By proceeding, you agree to our terms of service. 
            Your career plan will be available immediately after payment.
          </p>
        </motion.div>
      </main>
    </div>
  );
}
