const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Otp = require("../models/Otp");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");

const OTP_EXPIRY_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const SELF_ASSIGNABLE_ROLES = ["patient", "caregiver"];
const PASSWORD_MIN_LENGTH = 8;

// Used to keep login timing the same when the email does not exist
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(email);

const isStrongPassword = (pw) =>
  typeof pw === "string" &&
  pw.length >= PASSWORD_MIN_LENGTH &&
  pw.length <= 128 &&
  /[A-Za-z]/.test(pw) &&
  /\d/.test(pw);

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

const publicUser = (user) => ({
  id: user._id,
  email: user.email,
  name: user.name,
  role: user.role,
});

// Checks an emailed code. Returns { ok: true } or { ok: false, status, message }.
// A correct code is single use and is deleted here.
const checkOtp = async (email, otp) => {
  const record = await Otp.findOne({ email });
  if (!record || record.expiresAt < new Date()) {
    return { ok: false, status: 400, message: "OTP expired or not found" };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    await Otp.deleteMany({ email });
    return { ok: false, status: 429, message: "Too many attempts. Request a new OTP" };
  }

  const isMatch = await bcrypt.compare(otp, record.otpHash);
  if (!isMatch) {
    record.attempts += 1;
    await record.save();
    return { ok: false, status: 400, message: "Incorrect OTP" };
  }

  await Otp.deleteMany({ email });
  return { ok: true };
};

const requestOtp = async (req, res) => {
  try {
    const email = (req.body.email || "").toLowerCase().trim();

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "A valid email is required" });
    }

    // Generate a 6-digit code
    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    // Keep only one active OTP per email
    await Otp.deleteMany({ email });
    await Otp.create({
      email,
      otpHash,
      expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
    });

    await sendEmail({
      to: email,
      subject: "Your EpiBridge verification code",
      text: `Your EpiBridge verification code is ${otp}. It expires in ${OTP_EXPIRY_MINUTES} minutes.`,
    });

    res.json({ message: "OTP sent to your email" });
  } catch (err) {
    console.error("requestOtp error:", err.message);
    res.status(500).json({ message: "Could not send OTP" });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const email = (req.body.email || "").toLowerCase().trim();
    const otp = (req.body.otp || "").toString().trim();

    if (!isValidEmail(email) || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const check = await checkOtp(email, otp);
    if (!check.ok) {
      return res.status(check.status).json({ message: check.message });
    }

    // Find the user or create one on first login
    let user = await User.findOne({ email });
    if (!user) {
      const role = SELF_ASSIGNABLE_ROLES.includes(req.body.role)
        ? req.body.role
        : "patient";
      user = await User.create({
        email,
        name: (req.body.name || "").trim(),
        role,
        isVerified: true,
      });
    } else if (!user.isVerified) {
      // A password may have been set before the email was proven. Keep it only
      // when this verification comes from the registration form. Otherwise drop
      // it, so nobody can pre-register someone else's email with their own password.
      if (req.body.fromRegister !== true) {
        user.passwordHash = undefined;
      }
      user.isVerified = true;
      await user.save();
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    console.error("verifyOtp error:", err.message);
    res.status(500).json({ message: "Could not verify OTP" });
  }
};

// Creates an unverified account. The email is confirmed afterwards with an OTP.
const register = async (req, res) => {
  try {
    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").toLowerCase().trim();
    const password = req.body.password;
    const role = req.body.role;

    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "A valid email is required" });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message: `Password must be at least ${PASSWORD_MIN_LENGTH} characters and include a letter and a number`,
      });
    }
    if (role === "doctor") {
      return res.status(403).json({
        message: "Doctor accounts are verified by an administrator",
      });
    }
    if (!SELF_ASSIGNABLE_ROLES.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const existing = await User.findOne({ email });
    if (existing && existing.isVerified) {
      return res.status(409).json({
        message: "An account with this email already exists. Please log in.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    if (existing) {
      // Unverified registration being repeated: the latest details win
      existing.name = name;
      existing.role = role;
      existing.passwordHash = passwordHash;
      await existing.save();
    } else {
      await User.create({ name, email, role, passwordHash, isVerified: false });
    }

    res.status(201).json({ message: "Account created. Verify your email to finish." });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists. Please log in." });
    }
    console.error("register error:", err.message);
    res.status(500).json({ message: "Could not create the account" });
  }
};

const login = async (req, res) => {
  try {
    const email = (req.body.email || "").toLowerCase().trim();
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email }).select("+passwordHash");
    const canCheck = user && user.passwordHash && user.isVerified;
    const ok = await bcrypt.compare(password, canCheck ? user.passwordHash : DUMMY_HASH);

    // Same message for every failure, so the response does not reveal which emails exist
    if (!canCheck || !ok) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    console.error("login error:", err.message);
    res.status(500).json({ message: "Could not log in" });
  }
};

// Forgot password: the emailed code proves the owner, then a new password is set.
const resetPassword = async (req, res) => {
  try {
    const email = (req.body.email || "").toLowerCase().trim();
    const otp = (req.body.otp || "").toString().trim();
    const password = req.body.password;

    if (!isValidEmail(email) || !otp) {
      return res.status(400).json({ message: "Email and code are required" });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message: `Password must be at least ${PASSWORD_MIN_LENGTH} characters and include a letter and a number`,
      });
    }

    const check = await checkOtp(email, otp);
    if (!check.ok) {
      return res.status(check.status).json({ message: check.message });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "No account found for this email" });
    }

    user.passwordHash = await bcrypt.hash(password, 10);
    user.isVerified = true; // the code proved the email
    await user.save();

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    console.error("resetPassword error:", err.message);
    res.status(500).json({ message: "Could not reset the password" });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-__v");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ user });
  } catch (err) {
    console.error("getMe error:", err.message);
    res.status(500).json({ message: "Could not fetch user" });
  }
};

module.exports = { requestOtp, verifyOtp, register, login, resetPassword, getMe };