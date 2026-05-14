const express = require("express");
const path = require("path");
const session = require("express-session");
const mongoose = require("mongoose");
const ProblemAnalyzer = require("./services/ProblemAnalyzer");
const User = require("./models/User");

const app = express();
const analyzer = new ProblemAnalyzer();

mongoose.connect('mongodb://localhost:27017/govguide')
  .then(() => console.log('Connected to MongoDB successfully...'))
  .catch(err => console.error('Could not connect to MongoDB...', err));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: "govguide-secret",
  resave: false,
  saveUninitialized: true,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000 
  }
}));

app.use(express.static("public"));

function isLoggedIn(req, res, next) {
  if (req.session.user) {
    next();
  } else {
    if (req.headers.accept && req.headers.accept.includes('application/json')) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    res.redirect("/login.html");
  }
}

app.get("/", (req, res) => {
  if (req.session.user) {
    return res.redirect("/indexx.html");
  }
  return res.redirect("/login.html");
});

app.get("/indexx.html", isLoggedIn, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "indexx.html"));
});

app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const newUser = new User({ name, email, password });
    await newUser.save();
    req.session.user = { name: newUser.name, email: newUser.email };
    res.json({ message: "تم التسجيل بنجاح" });
  } catch (error) {
    res.status(409).json({ message: "خطأ في التسجيل، الإيميل قد يكون مستخدم" });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    if (user) {
      req.session.user = { name: user.name, email: user.email };
      res.status(200).json({ message: "تم تسجيل الدخول بنجاح" });
    } else {
      res.status(401).json({ message: "الإيميل أو كلمة المرور خطأ" });
    }
  } catch (error) {
    res.status(500).json({ message: "حدث خطأ في السيرفر" });
  }
});

app.post("/reset-password", async (req, res) => {
    try {
        const { email, newPassword } = req.body;
        const user = await User.findOneAndUpdate(
            { email: email }, 
            { password: newPassword },
            { new: true }
        );

        if (user) {
            res.status(200).json({ message: "تم تحديث كلمة المرور بنجاح" });
        } else {
            res.status(404).json({ message: "البريد الإلكتروني غير موجود" });
        }
    } catch (error) {
        res.status(500).json({ message: "حدث خطأ في السيرفر أثناء التحديث" });
    }
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.redirect("/login.html");
  });
});

app.post("/analyze", isLoggedIn, (req, res) => {
    try {
        const text = req.body.problem;
        if (!text) {
            return res.status(400).json({ message: "يرجى كتابة نص المشكلة" });
        }
        const result = analyzer.analyze(text);
        res.json({
            message: result.message,
            reason: result.reason,
            link: result.link 
        });
    } catch (error) {
        res.status(500).json({ message: "حدث خطأ في التحليل" });
    }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});