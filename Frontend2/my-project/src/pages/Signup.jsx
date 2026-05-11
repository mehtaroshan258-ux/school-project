import { motion } from "framer-motion";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { 
  School, 
  User, 
  Mail, 
  Lock, 
  Sparkles, 
  GraduationCap, 
  BookOpen,
  ChevronRight,
  Shield,
  Eye,
  EyeOff,
  Users,
  Award,
  CheckCircle2,
  XCircle
} from "lucide-react";

function Signup() {
  const navigate = useNavigate();

  const [data, setData] = useState({ 
    username: "", 
    useremail: "", 
    password: "", 
    role: "Teacher" 
  });

  const [showPass, setShowPass] = useState(false);
  const [strength, setStrength] = useState("");
  const [loading, setLoading] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const checkStrength = (pass) => {
    if (pass.length === 0) {
      setStrength("");
      return;
    }
    if (pass.length < 6) {
      setStrength("Weak");
    } else if (pass.match(/[A-Z]/) && pass.match(/[0-9]/) && pass.length >= 8) {
      setStrength("Strong");
    } else {
      setStrength("Medium");
    }
  };

  const getStrengthColor = () => {
    if (strength === "Strong") return "text-emerald-600";
    if (strength === "Medium") return "text-amber-500";
    if (strength === "Weak") return "text-rose-500";
    return "";
  };

  const getStrengthIcon = () => {
    if (strength === "Strong") return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
    if (strength === "Medium") return <Award className="w-4 h-4 text-amber-500" />;
    if (strength === "Weak") return <XCircle className="w-4 h-4 text-rose-500" />;
    return null;
  };

  const handleSignup = async () => {
    if (!data.username || !data.useremail || !data.password) {
      toast.error("Please fill all fields");
      return;
    }
    if (!agreeTerms) {
      toast.error("Please agree to Terms & Conditions");
      return;
    }
    if (data.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      await axios.post("http://localhost:3001/api/users/signup", data);
      toast.success("Account Created Successfully! 🎉");
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || "Signup Failed ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-sky-50 to-amber-50/30 p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute w-96 h-96 bg-gradient-to-br from-emerald-200/20 to-teal-200/20 rounded-full blur-3xl"
          animate={{ 
            x: [0, 100, 0],
            y: [0, -50, 0],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          style={{ top: '10%', left: '5%' }}
        />
        <motion.div
          className="absolute w-80 h-80 bg-gradient-to-br from-blue-200/20 to-indigo-200/20 rounded-full blur-3xl"
          animate={{ 
            x: [0, -80, 0],
            y: [0, 60, 0],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          style={{ bottom: '10%', right: '5%' }}
        />
        <motion.div
          className="absolute w-64 h-64 bg-gradient-to-br from-purple-200/20 to-pink-200/20 rounded-full blur-3xl"
          animate={{ 
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          style={{ top: '40%', right: '20%' }}
        />
      </div>

      {/* Floating Icons */}
      <motion.div
        animate={{ y: [0, -15, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-16 left-16 hidden lg:block"
      >
        <BookOpen className="w-8 h-8 text-emerald-400/40" />
      </motion.div>
      <motion.div
        animate={{ y: [0, 15, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-24 right-20 hidden lg:block"
      >
        <GraduationCap className="w-10 h-10 text-blue-400/40" />
      </motion.div>
      <motion.div
        animate={{ rotate: [0, 10, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-32 right-28 hidden lg:block"
      >
        <Sparkles className="w-6 h-6 text-amber-400/40" />
      </motion.div>
      <motion.div
        animate={{ x: [0, 20, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-32 left-28 hidden lg:block"
      >
        <Users className="w-8 h-8 text-purple-400/40" />
      </motion.div>

      {/* Header - Adjusted position */}
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="absolute top-4 w-full text-center z-20"
      >
        <div className="flex items-center justify-center gap-2 mb-1">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
            <School className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Learnify
          </h1>
        </div>
        <p className="text-gray-500 text-xs md:text-sm">
          Join Our Educational Community • Start Your Journey
        </p>
      </motion.div>

      {/* Main Card - WIDER & SHORTER */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white/80 backdrop-blur-xl border border-white/50 rounded-2xl shadow-2xl flex max-w-6xl w-full overflow-hidden relative z-10"
      >
        {/* Left Panel - Illustration */}
        <div className="hidden lg:flex w-1/2 relative items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-50 p-6">
          <div className="relative">
            {/* Main Illustration */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10"
            >
              <img
                src="https://cdn-icons-png.flaticon.com/512/2995/2995467.png"
                className="w-48 h-48 object-contain"
                alt="Signup"
              />
            </motion.div>

            {/* Decorative Elements */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                className="w-64 h-64 border-2 border-emerald-200/30 rounded-full absolute"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="w-72 h-72 border border-teal-200/20 rounded-full absolute"
              />
            </div>

            {/* Features List */}
            <div className="absolute -bottom-12 left-0 right-0">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white/70 backdrop-blur-sm rounded-xl p-3 border border-white/50"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-gray-700">Manage Classes & Students</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-gray-700">Track Attendance & Progress</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-gray-700">Secure & Easy to Use</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Quote */}
          <div className="absolute top-4 left-6 right-6">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-xl font-bold text-gray-800"
            >
              Start Your{" "}
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Teaching Journey
              </span>
            </motion.p>
            <p className="text-xs text-gray-500 mt-1">
              Create your account and begin managing your educational institution
            </p>
          </div>
        </div>

        {/* Right Panel - Signup Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
          <motion.div
            initial={{ x: 30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="w-full max-w-sm"
          >
            <div className="mb-4">
              <h2 className="text-xl font-bold text-gray-800 mb-1">Create Account ✨</h2>
              <p className="text-gray-500 text-xs">Fill your details to get started</p>
            </div>

            <div className="space-y-3">
              {/* Username Input */}
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={data.username}
                    onChange={(e) => setData({ ...data, username: e.target.value })}
                    className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-300 focus:border-transparent outline-none transition"
                  />
                </div>
              </div>

              {/* Email Input */}
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    placeholder="john@learnify.com"
                    value={data.useremail}
                    onChange={(e) => setData({ ...data, useremail: e.target.value })}
                    className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-300 focus:border-transparent outline-none transition"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="••••••••"
                    value={data.password}
                    onChange={(e) => {
                      setData({ ...data, password: e.target.value });
                      checkStrength(e.target.value);
                    }}
                    className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-300 focus:border-transparent outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Password Strength Indicator */}
              {strength && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2"
                >
                  <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${
                        strength === "Strong" ? "bg-emerald-500 w-full" :
                        strength === "Medium" ? "bg-amber-500 w-2/3" :
                        "bg-rose-500 w-1/3"
                      }`}
                    />
                  </div>
                  <div className={`flex items-center gap-1 text-xs ${getStrengthColor()}`}>
                    {getStrengthIcon()}
                    <span className="font-medium">{strength}</span>
                  </div>
                </motion.div>
              )}

              {/* Role Selection */}
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Register As</label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <select
                    value={data.role}
                    onChange={(e) => setData({ ...data, role: e.target.value })}
                    className="w-full pl-10 pr-8 py-2.5 rounded-lg bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-300 focus:border-transparent outline-none transition appearance-none cursor-pointer"
                  >
                    <option value="Teacher">👨‍🏫 Teacher</option>
                    <option value="Student">👨‍🎓 Student</option>
                  </select>
                  <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 rotate-90" />
                </div>
              </div>

              {/* Terms & Conditions */}
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-200 cursor-pointer"
                />
                <label className="text-xs text-gray-600">
                  I agree to the{" "}
                  <button className="text-emerald-600 hover:underline font-medium">
                    Terms of Service
                  </button>{" "}
                  and{" "}
                  <button className="text-emerald-600 hover:underline font-medium">
                    Privacy Policy
                  </button>
                </label>
              </div>

              {/* Signup Button */}
              <button
                onClick={handleSignup}
                disabled={loading}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-2.5 rounded-lg font-medium shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            {/* Login Link */}
            <p className="text-center mt-4 text-xs text-gray-600">
              Already have an account?{" "}
              <Link to="/" className="text-emerald-600 font-semibold hover:text-emerald-700 transition">
                Sign In
              </Link>
            </p>

            {/* Role Info */}
            <div className="mt-4 p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
              <div className="flex items-start gap-2">
                <div className="w-7 h-7 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Award className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-800 mb-0.5">
                    {data.role === "Teacher" ? "👨‍🏫 Teacher Account" : "👨‍🎓 Student Account"}
                  </p>
                  <p className="text-[10px] text-gray-500">
                    {data.role === "Teacher" 
                      ? "Create classes, manage students, track attendance and assignments."
                      : "Access courses, submit assignments, track your progress."}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Footer */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="absolute bottom-2 text-xs text-gray-400 z-20"
      >
        © 2025 Learnify. All rights reserved.
      </motion.p>
    </div>
  );
}

export default Signup;