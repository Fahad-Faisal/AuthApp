import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { Mail, Lock, User, Github, Chrome } from "lucide-react";
import React, { useState, type FormEvent, useRef } from "react";
import toast from "react-hot-toast";
import type RegisterData from "@/models/RegisterData";
import { registerUser } from "@/services/AuthService";
import { useNavigate } from "react-router";
import OAuth2Buttons from "@/components/OAuth2Buttons";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { Spinner } from "@/components/ui/spinner";

function Signup() {
  const [data, setData] = useState<RegisterData>({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<any>(null);
  const [captchaToken, setCaptchaToken] = useState<string>("");
  const [captchaError, setCaptchaError] = useState<string>("");
  const [isCaptchaComplete, setIsCaptchaComplete] = useState<boolean>(false);

  const navigate = useNavigate();
  const turnstileRef = useRef<TurnstileInstance>(null);

  // Get your site key from Cloudflare Turnstile dashboard
  const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || "your-site-key-here";

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setData((value) => ({
      ...value,
      [event.target.name]: event.target.value,
    }));
  };

  const handleFormSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    console.log(data);

    // Validations
    if (data.name.trim() === "") {
      toast.error("Name is required !");
      return;
    }

    if (data.email.trim() === "") {
      toast.error("Email is required !");
      return;
    }

    if (data.password.trim() === "") {
      toast.error("Password is required !");
      return;
    }

    // Captcha validation (already handled by button disable, but kept for safety)
    if (!captchaToken) {
      setCaptchaError("Please complete the captcha verification");
      toast.error("Please complete the captcha verification");
      return;
    }

    // Form submit for registrations
    try {
      setLoading(true);
      setCaptchaError("");

      // Here you would typically verify the captcha token on your backend
      // before proceeding with the registration. For example:
      // const captchaVerified = await verifyCaptcha(captchaToken);
      // if (!captchaVerified) {
      //   throw new Error("Captcha verification failed");
      // }

      const result = await registerUser(data);
      console.log(result);
      toast.success("User registered successfully...");
      
      // Reset form
      setData({
        name: "",
        email: "",
        password: "",
      });
      
      // Reset captcha
      if (turnstileRef.current) {
        turnstileRef.current.reset();
      }
      setCaptchaToken("");
      setIsCaptchaComplete(false);

      // Navigate to login
      navigate("/login");
    } catch (error: any) {
      console.log(error);
      
      // Reset captcha on error
      if (turnstileRef.current) {
        turnstileRef.current.reset();
      }
      setCaptchaToken("");
      setIsCaptchaComplete(false);
      
      // Show error message
      const errorMsg = error?.response?.data?.message || "Error in registering the user...";
      toast.error(errorMsg);
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCaptchaSuccess = (token: string) => {
    setCaptchaToken(token);
    setCaptchaError("");
    setIsCaptchaComplete(true);
  };

  const handleCaptchaError = () => {
    setCaptchaToken("");
    setCaptchaError("Captcha verification failed. Please try again.");
    setIsCaptchaComplete(false);
  };

  const handleCaptchaExpire = () => {
    setCaptchaToken("");
    setIsCaptchaComplete(false);
  };

  // Check if form is valid and ready for submission
  const isFormValid = () => {
    return (
      data.name.trim() !== "" &&
      data.email.trim() !== "" &&
      data.password.trim() !== "" &&
      isCaptchaComplete
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-md"
      >
        <Card className="bg-card/70 backdrop-blur-xl border-border shadow-2xl rounded-2xl p-6">
          <CardContent>
            {/* Heading */}
            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-4xl font-bold text-center"
            >
              Create Your Account
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-center text-muted-foreground mt-2"
            >
              Join the next-generation authentication platform
            </motion.p>

            {/* Form */}
            <form onSubmit={handleFormSubmit} className="mt-8 space-y-6">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    className="pl-10"
                    name="name"
                    value={data.name}
                    onChange={handleInputChange}
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    className="pl-10"
                    name="email"
                    value={data.email}
                    onChange={handleInputChange}
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-10"
                    name="password"
                    value={data.password}
                    onChange={handleInputChange}
                    disabled={loading}
                  />
                </div>
              </div>

              <Button 
                disabled={loading || !isCaptchaComplete}
                className={`w-full rounded-2xl text-lg ${
                  !isCaptchaComplete ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {loading ? (
                  <>
                    <Spinner />
                    Creating Account...
                  </>
                ) : (
                  "Sign Up"
                )}
              </Button>

              {/* Cloudflare Turnstile Captcha */}
              <div className="flex justify-center mt-2">
                <Turnstile
                  ref={turnstileRef}
                  siteKey={SITE_KEY}
                  onSuccess={handleCaptchaSuccess}
                  onError={handleCaptchaError}
                  onExpire={handleCaptchaExpire}
                  options={{
                    theme: "light", // or "dark" based on your theme
                    size: "normal", // "normal" or "compact"
                    appearance: "always",
                  }}
                />
              </div>

              {captchaError && (
                <div className="text-sm text-red-500 text-center">
                  {captchaError}
                </div>
              )}

              {!isCaptchaComplete && !captchaError && (
                <div className="text-sm text-muted-foreground text-center">
                  Please complete the captcha verification to continue
                </div>
              )}

              {/* Divider */}
              <div className="flex items-center gap-4 my-4">
                <div className="flex-1 h-[1px] bg-border"></div>
                <span className="text-muted-foreground text-sm">OR</span>
                <div className="flex-1 h-[1px] bg-border"></div>
              </div>

              {/* OAuth Buttons */}
              <OAuth2Buttons />
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default Signup;