// require("dotenv").config();
// const http = require("http");
// const express = require("express");
// const { db } = require("./config/conn");
// const app = express();
// const session = require("express-session");
// const pgSession = require("connect-pg-simple")(session);
// const { Pool } = require("pg");
// const GoogleStrategy = require("passport-google-oauth20").Strategy;
// const path = require("path");
// const fs = require("fs");
// const bodyParser = require("body-parser");
// const methodOverride = require("method-override");
// const multer = require("multer");
// const passport = require("passport");
// const axios = require("axios");
// const cors = require("cors");
// const { Server } = require("socket.io");
// const certPath = path.join(__dirname, "./tidb.pem");
// const cert = fs.readFileSync(certPath);

// app.use(methodOverride("_method"));
// app.use(express.json({ limit: "50mb" }));
// app.use(express.urlencoded({ limit: "50mb", extended: true }));

// app.use(
//   cors({
//     origin: process.env.FRONTEND_URL,
//     methods: ["GET", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
//     credentials: true,
//     allowedHeaders: ["Content-Type", "Authorization"],
//   }),
// );

// app.set("trust proxy", 1);

// const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
// const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;

// // const db = new Pool({
// //   host: process.env.DB_HOST,
// //   user: process.env.DB_USER,
// //   port: process.env.DB_PORT,
// //   password: process.env.DB_PASSWORD,
// //   database: process.env.DB_NAME,
// //   connectionTimeoutMillis: 5000,
// //   idleTimeoutMillis: 10000,
// //   max: 10,
// //   // Enable SSL only if connecting to a cloud DB in dev; disable for local Postgres
// //   ssl: process.env.DB_HOST !== 'localhost' ? { rejectUnauthorized: false } : false
// // });

// // Configure Session Store
// const store = new pgSession({
//   pool: db,
//   tableName: "session",
//   createTableIfMissing: true,
//   clearExpired: true,
//   checkExpirationInterval: 900000, // 15 mins
//   expiration: 86400000, // 24 hours
// });

// // Session Middleware (Dev Settings)
// app.use(
//   session({
//     secret: process.env.SESSION || "dev_secret_key",
//     resave: false,
//     saveUninitialized: false,
//     store: store,
//     cookie: {
//       secure: false, // Must be false for http://localhost
//       httpOnly: true,
//       sameSite: "lax", // Use 'lax' for local HTTP development
//       maxAge: 1000 * 60 * 60 * 24, // 1 day
//     },
//   }),
// );

// app.use(passport.initialize());
// app.use(passport.session());

// passport.use(
//   new GoogleStrategy(
//     {
//       clientID: GOOGLE_CLIENT_ID,
//       clientSecret: GOOGLE_CLIENT_SECRET,
//       callbackURL: process.env.REDIRECT_URI,
//       scope: ["profile", "email", "https://www.googleapis.com/auth/drive.file"],
//     },

//     async (accessToken, refreshToken, profile, done) => {
//       const user = {
//         selleremail: profile.emails[0].value,
//         sellerpic: profile.photos[0].value,
//         sellername: profile.displayName,
//         accessToken,
//         refreshToken,
//       };

//       return done(null, user);
//     },
//   ),
// );

// passport.serializeUser((user, done) => {
//   done(null, user);
// });
// passport.deserializeUser((user, done) => {
//   done(null, user);
// });

// app.set("view engine", "ejs");
// app.set("views", path.join(__dirname, "views"));

// app.use(express.static(path.join(__dirname, "public")));
// app.use(express.static(path.join(__dirname, "uploads")));
// app.use(express.static(path.join(__dirname, "ids")));
// app.use(express.static(path.join(__dirname, "selfies")));

// const routerPath = path.join(__dirname, "router");
// fs.readdirSync(routerPath).forEach((file) => {
//   if (file.endsWith(".js")) {
//     const route = require(path.join(routerPath, file));
//     const routePath = `/${file.replace(".js", "") === "index" ? "" : file.replace(".js", "")}`;
//     if (typeof route === "function") {
//       app.use(routePath, route);
//     } else {
//       console.error(`Route file '${file}' does not export a valid router.`);
//     }
//   }
// });

// // app.use((err, req, res, next) => {
// //     console.error(err.stack)
// //     res.status(500).json({ message: err });

// // });

// const port = process.env.PORT || 3001; //we using any port or 3000
// const host = "0.0.0.0";

// function startServer(app, port = 3001) {
//   const server = http.createServer(app);

//   const io = new Server(server, {
//     cors: { origin: `${process.env.BACKEND_URL}` },
//   });

//   app.set("io", io);

//   io.on("connection", () => {});

//   server.listen(port, host);
//   return server;
// }

// startServer(app, port);

// module.exports = app;


require("dotenv").config();
const http = require("http");
const path = require("path");
const fs = require("fs");
const express = require("express");
const session = require("express-session");
const pgSession = require("connect-pg-simple")(session);
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const methodOverride = require("method-override");
const cors = require("cors");
const { Server } = require("socket.io");
const { db } = require("./config/conn");

const app = express();
const isProd = process.env.NODE_ENV === "production";

app.set("trust proxy", 1);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(methodOverride("_method"));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

const store = new pgSession({
  pool: db,
  tableName: "session",
  createTableIfMissing: true,
  clearExpired: true,
  checkExpirationInterval: 900000, // 15 mins
  expiration: 86400000, // 24 hours
});

app.use(
  session({
    secret: process.env.SESSION || "dev_secret_key",
    resave: false,
    saveUninitialized: false,
    store,
    cookie: {
      secure: isProd,
      httpOnly: true,
      sameSite: isProd ? "none" : "lax",
      maxAge: 1000 * 60 * 60 * 24, // 1 day
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.REDIRECT_URI,
      scope: ["profile", "email", "https://www.googleapis.com/auth/drive.file"],
    },
    async (accessToken, refreshToken, profile, done) => {
      const user = {
        selleremail: profile.emails?.[0]?.value || null,
        sellerpic: profile.photos?.[0]?.value || null,
        sellername: profile.displayName || "",
        accessToken,
        refreshToken,
      };
      return done(null, user);
    }
  )
);

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.static(path.join(__dirname, "uploads")));
app.use(express.static(path.join(__dirname, "ids")));
app.use(express.static(path.join(__dirname, "selfies")));

const routerPath = path.join(__dirname, "router");
fs.readdirSync(routerPath).forEach((file) => {
  if (!file.endsWith(".js")) return;
  const route = require(path.join(routerPath, file));
  const baseName = file.replace(".js", "");
  const routePath = baseName === "index" ? "/" : `/${baseName}`;

  if (typeof route === "function") {
    app.use(routePath, route);
  } else {
    console.error(`Route file '${file}' does not export a valid router.`);
  }
});

app.use((err, req, res, next) => {
  console.error(err.stack || err);
  if (res.headersSent) return next(err);
  return res.status(err.status || 500).json({
    success: false,
    message: isProd ? "Internal server error" : err.message,
  });
});

const port = Number(process.env.PORT) || 3001;
const host = "0.0.0.0";

function startServer(expressApp, listenPort = 3001) {
  const server = http.createServer(expressApp);

  const io = new Server(server, {
    cors: {
      origin: allowedOrigins.length > 0 ? allowedOrigins : process.env.FRONTEND_URL,
      credentials: true,
    },
  });

  expressApp.set("io", io);
  io.on("connection", () => {});

  server.listen(listenPort, host);
  return server;
}

startServer(app, port);

module.exports = app;