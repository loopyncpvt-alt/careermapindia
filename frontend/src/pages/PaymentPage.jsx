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
  Lock,
  CreditCard,
  BadgeCheck
} from "lucide-react";
import { motion } from "framer-motion";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function PaymentPage() {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [submission, setSubmission] = useState(null);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  useEffect(() => {
    const loadRazorpayScript = () => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => setRazorpayLoaded(true);
      document.body.appendChild(script);
    };

    const fetchSubmission = async () => {
      try {
        const response = await axios.get(`${API}/career/submission/${submissionId}`);
        setSubmission(response.data);
        
        if (response.data.payment_status === "completed") {
          navigate(`/results/${submissionId}`);
        }
      } catch (error) {
        console.error("Failed to fetch submission:", error);
        toast.error("Session expired. Please start again.");
        navigate("/career-form");
      }
    };

    fetchSubmission();
    loadRazorpayScript();
  }, [submissionId, navigate]);

  const handlePayment = async () => {
    if (!razorpayLoaded) {
      toast.error("Payment system loading. Please wait...");
      return;
    }

    setIsLoading(true);
    try {
      const orderResponse = await axios.post(`${API}/payment/create-order`, {
        submission_id: submissionId,
        amount: 19900
      });

      const { order_id, amount, key_id } = orderResponse.data;

      const options = {
        key: key_id,
        amount: amount,
        currency: "INR",
        name: "CAREERMAPINDIA",
        description: "5-Page Career Plan + Professional Resume",
        image: "https://images.pexels.com/photos/7616700/pexels-photo-7616700.jpeg?w=100",
        order_id: order_id,
        handler: async function (response) {
          try {
            await axios.post(`${API}/payment/verify`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              submission_id: submissionId
            });
            toast.success("Payment successful! Redirecting to your career plan...");
            navigate(`/results/${submissionId}`);
          } catch (error) {
            toast.error("Payment verification failed. Please contact support.");
          }
        },
        prefill: {
          name: submission?.form_data?.name || "",
          email: submission?.form_data?.email || "",
          contact: submission?.form_data?.phone || ""
        },
        notes: {
          submission_id: submissionId
        },
        theme: {
          color: "#0f172a",
          backdrop_color: "rgba(0,0,0,0.7)"
        },
        config: {
          display: {
            blocks: {
              utib: {
                name: "Pay using UPI",
                instruments: [
                  {
                    method: "upi",
                    flows: ["qr", "collect", "intent"]
                  }
                ]
              },
              other: {
                name: "Other Payment Methods",
                instruments: [
                  { method: "card" },
                  { method: "netbanking" },
                  { method: "wallet" }
                ]
              }
            },
            sequence: ["block.utib", "block.other"],
            preferences: {
              show_default_blocks: true
            }
          }
        },
        modal: {
          ondismiss: function() {
            setIsLoading(false);
            toast.info("Payment cancelled");
          },
          confirm_close: true,
          escape: false
        },
        retry: {
          enabled: true,
          max_count: 3
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (response) {
        toast.error(`Payment failed: ${response.error.description}`);
        setIsLoading(false);
      });
      razorpay.open();
    } catch (error) {
      console.error("Payment error:", error);
      toast.error("Unable to initiate payment. Please try again.");
      setIsLoading(false);
    }
  };

  const deliverables = [
    { icon: FileText, label: "5-Page Comprehensive Career Plan PDF", highlight: true },
    { icon: Target, label: "8 Personalized Career Paths with Salaries" },
    { icon: FileText, label: "Professional ATS-Friendly Resume PDF", highlight: true },
    { icon: CheckCircle2, label: "30-Day Action Plan with Daily Tasks" },
    { icon: IndianRupee, label: "Industry Salary Benchmarks 2025" },
    { icon: BadgeCheck, label: "Top Hiring Companies List" }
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

      <main className="max-w-2xl mx-auto px-4 py-8 md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Success Message */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="font-heading text-2xl md:text-3xl font-bold text-primary mb-2">
              Your Career Analysis is Ready!
            </h1>
            <p className="text-muted-foreground text-lg">
              Complete payment to unlock your personalized career roadmap
            </p>
          </div>

          {/* Preview Card */}
          {submission?.career_results && (
            <Card className="p-6 mb-6 bg-gradient-to-r from-primary/5 to-secondary/10 border-primary/20">
              <h3 className="font-heading font-semibold text-primary mb-4 text-lg">
                Preview: Your Top Career Match
              </h3>
              <div className="bg-white rounded-xl p-5 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-bold text-xl text-primary">
                      {submission.career_results.careers?.[0]?.title || "Your Top Career"}
                    </h4>
                    <p className="text-green-600 font-semibold text-lg mt-1">
                      Entry: {submission.career_results.careers?.[0]?.entry_income || "4-8 LPA"}
                    </p>
                  </div>
                  <div className="px-4 py-1.5 bg-secondary rounded-full text-sm font-bold text-primary">
                    #1 Match
                  </div>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="text-sm">+ {(submission.career_results.careers?.length || 8) - 1} more career paths</span>
                  <span>•</span>
                  <span className="text-sm">Detailed analysis inside</span>
                </div>
              </div>
            </Card>
          )}

          {/* Payment Card */}
          <Card className="p-6 md:p-8 shadow-xl border-2 border-primary/10">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary/30 text-primary text-sm font-semibold mb-4">
                <Lock className="w-4 h-4" />
                Secure One-Time Payment
              </div>
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-6xl md:text-7xl font-heading font-bold text-primary">₹199</span>
                <span className="text-xl text-muted-foreground line-through">₹499</span>
              </div>
              <p className="text-green-600 font-semibold mt-2">60% OFF - Limited Time Offer</p>
            </div>

            {/* Deliverables */}
            <div className="space-y-3 mb-8">
              <h4 className="font-semibold text-primary mb-4">What You Will Get:</h4>
              {deliverables.map((item, i) => (
                <div key={i} className={`flex items-center gap-3 p-3 rounded-lg ${item.highlight ? 'bg-secondary/20' : 'bg-muted/30'}`}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.highlight ? 'bg-secondary' : 'bg-primary/10'}`}>
                    <item.icon className={`w-5 h-5 ${item.highlight ? 'text-primary' : 'text-primary/70'}`} />
                  </div>
                  <span className={`font-medium ${item.highlight ? 'text-primary' : 'text-foreground'}`}>{item.label}</span>
                </div>
              ))}
            </div>

            {/* Payment Button */}
            <Button
              data-testid="pay-now-btn"
              size="lg"
              onClick={handlePayment}
              disabled={isLoading || !razorpayLoaded}
              className="w-full h-16 rounded-2xl bg-primary text-white hover:bg-primary/90 font-bold text-xl shadow-xl shadow-primary/30 active:scale-[0.98] transition-transform"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-6 h-6 mr-3 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                <>
                  <CreditCard className="w-6 h-6 mr-3" />
                  Pay ₹199 & Get Instant Access
                </>
              )}
            </Button>

            {/* Trust Badges */}
            <div className="mt-8 pt-6 border-t border-border">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="flex flex-col items-center">
                  <Shield className="w-6 h-6 text-green-600 mb-1" />
                  <span className="text-xs text-muted-foreground">100% Secure</span>
                </div>
                <div className="flex flex-col items-center">
                  <CheckCircle2 className="w-6 h-6 text-green-600 mb-1" />
                  <span className="text-xs text-muted-foreground">Instant Delivery</span>
                </div>
                <div className="flex flex-col items-center">
                  <BadgeCheck className="w-6 h-6 text-green-600 mb-1" />
                  <span className="text-xs text-muted-foreground">Trusted by 10K+</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Payment Methods */}
          <div className="mt-6">
            <p className="text-sm text-muted-foreground mb-4 text-center">Pay easily with</p>
            
            {/* UPI Apps */}
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border shadow-sm">
                <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg" alt="UPI" className="h-6" />
                <span className="text-sm font-medium">UPI</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border shadow-sm">
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Google_Pay_Logo.svg/512px-Google_Pay_Logo.svg.png" alt="Google Pay" className="h-6" />
                <span className="text-sm font-medium">GPay</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border shadow-sm">
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Paytm_Logo_%28standalone%29.svg/512px-Paytm_Logo_%28standalone%29.svg.png" alt="Paytm" className="h-5" />
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border shadow-sm">
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/PhonePe_Logo.svg/512px-PhonePe_Logo.svg.png" alt="PhonePe" className="h-6" />
              </div>
            </div>

            {/* QR Code Info */}
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl p-4 mb-4 border border-purple-100">
              <div className="flex items-center justify-center gap-3">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                  <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                  </svg>
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-purple-800">Scan & Pay with QR Code</p>
                  <p className="text-xs text-purple-600">Use any UPI app to scan and pay instantly</p>
                </div>
              </div>
            </div>

            {/* Other Methods */}
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <span className="px-3 py-1 bg-muted rounded-full text-xs text-muted-foreground">Credit/Debit Cards</span>
              <span className="px-3 py-1 bg-muted rounded-full text-xs text-muted-foreground">Net Banking</span>
              <span className="px-3 py-1 bg-muted rounded-full text-xs text-muted-foreground">Wallets</span>
            </div>

            {/* Powered by */}
            <div className="flex items-center justify-center gap-2 mt-4">
              <span className="text-xs text-muted-foreground">Secured by</span>
              <img src="https://razorpay.com/assets/razorpay-logo.svg" alt="Razorpay" className="h-4 opacity-70" />
            </div>
          </div>

          {/* Note */}
          <p className="text-center text-sm text-muted-foreground mt-8 max-w-md mx-auto">
            By proceeding with payment, you agree to our terms of service. 
            Your career plan and resume will be available for download immediately after payment.
          </p>
        </motion.div>
      </main>
    </div>
  );
}
