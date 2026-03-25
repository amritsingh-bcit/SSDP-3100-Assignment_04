require("dotenv").config();
const express = require("express");
const path = require("path");
const expressLayouts = require("express-ejs-layouts");
const morgan = require("morgan");
const methodOverride = require("method-override");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const passport = require("./config/passport");
const connectDB = require("./config/db");
const injectLocals = require("./middleware/locals");

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDB();

// View Engine & Layouts
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(expressLayouts);
app.set("layout", "layouts/layout-full");

//middleware
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// Session
app.use(
  session({
    secret: process.env.SESSION_SECRET || "fallback-dev-secret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 }, // 1 day
  }),
);

// Passport
app.use(passport.initialize());
app.use(passport.session());

// Inject currentUser into every view
app.use(injectLocals);

// Auth routes
app.use("/auth", require("./src/routes/auth.routes"));

// Public HTML routes
app.use("/", require("./src/routes/pages.routes"));
app.use("/contact", require("./src/routes/contact.routes"));
app.use("/projects", require("./src/routes/projects.routes"));

// Admin routes
app.use("/admin", require("./src/routes/admin/index.routes"));
app.use("/admin/contacts", require("./src/routes/admin/contacts.routes"));
app.use("/admin/categories", require("./src/routes/admin/categories.routes"));
app.use("/admin/projects", require("./src/routes/admin/projects.routes"));
app.use("/admin/users", require("./src/routes/admin/users.routes"));

// API routes
app.use("/api/projects", require("./src/routes/api/projects.routes"));
app.use("/api/categories", require("./src/routes/api/categories.routes"));

// 404 / error handling
app.all("/api/*path", (req, res) => {
  res.status(404).json({ error: "Not Found" });
});

app.use((req, res) => {
  res.status(404).render("404", { title: "404 Not Found" });
});

app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`));
