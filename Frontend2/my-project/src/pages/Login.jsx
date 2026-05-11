import { motion } from "framer-motion";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import useAuth from "../store/useAuth";
import toast from "react-hot-toast";
import { 
  School, 
  Mail, 
  Lock, 
  Sparkles, 
  GraduationCap, 
  BookOpen, 
  Users,
  ChevronRight,
  Star,
  Shield,
  Eye,
  EyeOff,
  Key,
  Fingerprint
} from "lucide-react";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [data, setData] = useState({
    useremail: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = async () => {
    if (!data.useremail || !data.password) {
      toast.error("Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:3001/api/users/login",
        data
      );

      if (res.data.token) {
        // 🆕 Save token
        login(res.data.token, res.data.user.role);
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user_id", res.data.user.user_id);
        localStorage.setItem("role", res.data.user.role);
        localStorage.setItem("username", res.data.user.username);
        
        // 🆕 Role-specific IDs
        if (res.data.user.role === 'Teacher') {
            localStorage.setItem('teacher_id', res.data.user.teacher_id || res.data.user.user_id);
            localStorage.setItem('teacherStatus', res.data.user.teacherStatus);
            console.log('✅ Teacher ID saved:', res.data.user.teacher_id);
        }
        
        if (res.data.user.role === 'Student') {
            localStorage.setItem('student_id', res.data.user.student_id || 'S1');
            localStorage.setItem('studentStatus', res.data.user.studentStatus);
            console.log('✅ Student ID saved:', res.data.user.student_id);
        }
        
        if (rememberMe) {
          localStorage.setItem("remembered_email", data.useremail);
        }

        toast.success("Login Successful 🚀");

        // Redirect based on role
        if (res.data.user.role === "Teacher") {
          navigate("/teacher-dashboard");
        } else if (res.data.user.role === "Student") {
          navigate("/student-dashboard");
        } else {
          navigate("/dashboard");
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Login Failed ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-sky-50 to-amber-50/30 p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute w-[600px] h-[600px] bg-gradient-to-br from-blue-200/15 to-indigo-200/15 rounded-full blur-3xl"
          animate={{ x: [0, 80, 0], y: [0, -40, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          style={{ top: '-10%', left: '-5%' }}
        />
        <motion.div
          className="absolute w-[500px] h-[500px] bg-gradient-to-br from-emerald-200/15 to-teal-200/15 rounded-full blur-3xl"
          animate={{ x: [0, -60, 0], y: [0, 50, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          style={{ bottom: '-10%', right: '-5%' }}
        />
        <motion.div
          className="absolute w-[400px] h-[400px] bg-gradient-to-br from-amber-200/10 to-orange-200/10 rounded-full blur-3xl"
          animate={{ x: [0, 40, 0], y: [0, 20, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          style={{ top: '30%', right: '15%' }}
        />
      </div>

      {/* Floating Icons - Repositioned */}
      <motion.div
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-16 left-16 hidden lg:block"
      >
        <BookOpen className="w-8 h-8 text-blue-400/30" />
      </motion.div>
      <motion.div
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-20 right-16 hidden lg:block"
      >
        <GraduationCap className="w-10 h-10 text-emerald-400/30" />
      </motion.div>
      <motion.div
        animate={{ rotate: [0, 8, -8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-32 right-24 hidden lg:block"
      >
        <Star className="w-6 h-6 text-amber-400/30 fill-amber-400/15" />
      </motion.div>
      <motion.div
        animate={{ x: [0, 15, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-32 left-24 hidden lg:block"
      >
        <Users className="w-8 h-8 text-purple-400/30" />
      </motion.div>

      {/* Header - Adjusted */}
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="absolute top-4 w-full text-center z-20"
      >
        <div className="flex items-center justify-center gap-2 mb-1">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
            <School className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Learnify
          </h1>
        </div>
        <p className="text-gray-500 text-xs md:text-sm">
          School Management System • Empower Education
        </p>
      </motion.div>

      {/* Main Card - WIDER & SHORTER */}
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.15 }}
        className="bg-white/80 backdrop-blur-xl border border-white/50 rounded-2xl shadow-2xl flex max-w-6xl w-full overflow-hidden relative z-10"
      >
        {/* Left Panel - Illustration */}
        <div className="hidden lg:flex w-1/2 relative items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
          <div className="relative">
            {/* Main Illustration */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10"
            >
              <img
                src="https://cdn-icons-png.flaticon.com/512/3135/3135755.png"
                className="w-48 h-48 object-contain"
                alt="Education"
              />
            </motion.div>

            {/* Decorative Rings */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                className="w-64 h-64 border-2 border-blue-200/30 rounded-full absolute"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="w-72 h-72 border border-indigo-200/20 rounded-full absolute"
              />
            </div>

            {/* Floating Elements */}
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-4 -left-4"
            >
              <Sparkles className="w-5 h-5 text-amber-400" />
            </motion.div>
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-4 -right-4"
            >
              <Shield className="w-5 h-5 text-emerald-400" />
            </motion.div>

            {/* Feature Pills */}
            <div className="absolute -bottom-10 left-0 right-0 flex justify-center gap-2">
              <motion.span 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="px-3 py-1.5 bg-white/70 backdrop-blur-sm rounded-full text-xs text-gray-700 shadow-sm border border-white/50 flex items-center gap-1"
              >
                <Key className="w-3 h-3 text-blue-500" />
                Secure
              </motion.span>
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="px-3 py-1.5 bg-white/70 backdrop-blur-sm rounded-full text-xs text-gray-700 shadow-sm border border-white/50 flex items-center gap-1"
              >
                <Fingerprint className="w-3 h-3 text-emerald-500" />
                Fast
              </motion.span>
              <motion.span 
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 }}
                className="px-3 py-1.5 bg-white/70 backdrop-blur-sm rounded-full text-xs text-gray-700 shadow-sm border border-white/50 flex items-center gap-1"
              >
                <Users className="w-3 h-3 text-purple-500" />
                Reliable
              </motion.span>
            </div>
          </div>

          {/* Quote - Compact */}
          <div className="absolute top-4 left-6 right-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-white/60 backdrop-blur-sm rounded-xl p-3 border border-white/50"
            >
              <p className="text-xs text-gray-700 italic text-center">
                "Education is the passport to the future"
              </p>
              <p className="text-[10px] text-gray-500 text-center mt-1">— Malcolm X</p>
            </motion.div>
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="w-full max-w-sm"
          >
            <div className="mb-5">
              <h2 className="text-xl font-bold text-gray-800 mb-1">Welcome Back! 👋</h2>
              <p className="text-gray-500 text-xs">Please sign in to continue</p>
            </div>

            <div className="space-y-3">
              {/* Email Input */}
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    placeholder="admin@learnify.com"
                    value={data.useremail}
                    onChange={(e) => setData({ ...data, useremail: e.target.value })}
                    onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-blue-300 focus:border-transparent outline-none transition"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={data.password}
                    onChange={(e) => setData({ ...data, password: e.target.value })}
                    onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                    className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-blue-300 focus:border-transparent outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember & Forgot */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-200" 
                  />
                  <span className="text-xs text-gray-600">Remember me</span>
                </label>
                <button className="text-xs text-blue-600 hover:text-blue-700 font-medium transition">
                  Forgot Password?
                </button>
              </div>

              {/* Login Button */}
              <button
                onClick={handleLogin}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2.5 rounded-lg font-medium shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ChevronRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>

            {/* Signup Link */}
            <p className="text-center mt-4 text-xs text-gray-600">
              Don't have an account?{" "}
              <Link to="/signup" className="text-blue-600 font-semibold hover:text-blue-700 transition">
                Create Account
              </Link>
            </p>

            {/* Quick Login - Horizontal */}
            <div className="mt-4 p-3 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 rounded-xl border border-blue-100">
              <p className="text-[10px] text-gray-500 text-center mb-2 flex items-center justify-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                Quick Demo Access
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => setData({ useremail: "admin@learnify.com", password: "admin123" })}
                  className="py-2 px-3 bg-white rounded-lg text-xs text-gray-700 hover:bg-blue-50 transition text-center font-medium shadow-sm"
                >
                  👑 Admin
                </button>
                <button 
                  onClick={() => setData({ useremail: "teacher@learnify.com", password: "teacher123" })}
                  className="py-2 px-3 bg-white rounded-lg text-xs text-gray-700 hover:bg-emerald-50 transition text-center font-medium shadow-sm"
                >
                  👨‍🏫 Teacher
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Footer */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="absolute bottom-2 text-[10px] text-gray-400 z-20"
      >
        © 2025 Learnify. All rights reserved.
      </motion.p>
    </div>
  );
}

export default Login;