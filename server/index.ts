import express, { type Request, Response, NextFunction } from "express";
import session from "express-session";
import passport from "passport";
import { registerRoutes } from "./routes";
import { registerAltRoutes } from "./alt-routes";
import { registerAltAuthRoutes } from "./alt-auth";
import { setupVite, serveStatic, log } from "./vite";
import { altDb } from "./alt-db";
const app = express();

// Function to update grade enum
async function updateGradeEnum() {
  try {
    console.log('Updating grade enum to include LKG, UKG, and grades 1-7...');
    
    const queries = [
      "ALTER TYPE grade ADD VALUE IF NOT EXISTS 'pre-KG'",
      "ALTER TYPE grade ADD VALUE IF NOT EXISTS 'LKG'",
      "ALTER TYPE grade ADD VALUE IF NOT EXISTS 'UKG'",
      "ALTER TYPE grade ADD VALUE IF NOT EXISTS 'mont1'",
      "ALTER TYPE grade ADD VALUE IF NOT EXISTS 'mont2'",
      "ALTER TYPE grade ADD VALUE IF NOT EXISTS '1'",
      "ALTER TYPE grade ADD VALUE IF NOT EXISTS '2'",
      "ALTER TYPE grade ADD VALUE IF NOT EXISTS '3'",
      "ALTER TYPE grade ADD VALUE IF NOT EXISTS '4'",
      "ALTER TYPE grade ADD VALUE IF NOT EXISTS '5'",
      "ALTER TYPE grade ADD VALUE IF NOT EXISTS '6'",
      "ALTER TYPE grade ADD VALUE IF NOT EXISTS '7'",
      "ALTER TYPE grade ADD VALUE IF NOT EXISTS '8'"
    ];
    
    for (const query of queries) {
      try {
        await altDb.execute(query);
        console.log(`✓ ${query}`);
      } catch (error: any) {
        if (error.message.includes('already exists')) {
          console.log(`✓ ${query} (already exists)`);
        } else {
          console.log(`✗ ${query}: ${error.message}`);
        }
      }
    }
    
    console.log('Grade enum update completed!');
  } catch (error) {
    throw error;
  }
}
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: false }));

// Session middleware for alternate authentication
app.use(session({
  secret: process.env.ALT_SESSION_SECRET || 'dev-alt-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  let server;
  
  // Only register original routes if DATABASE_URL is set (for Replit compatibility)
  if (process.env.DATABASE_URL) {
    server = await registerRoutes(app);
  } else {
    // Create a basic HTTP server for alternate routes
    const { createServer } = await import("http");
    server = createServer(app);
  }

  // Always register alternate routes
  await registerAltRoutes(app);
  registerAltAuthRoutes(app);

  // Update grade enum if needed
  try {
    await updateGradeEnum();
  } catch (error) {
    console.log("Could not update grade enum (this is okay if database is not accessible):", (error as Error).message);
  }

  // JSON 404 handler for API routes
  app.use('/api/*', (req, res) => {
    res.status(404).json({ message: 'Not Found' });
  });
  
  app.use('/alt-api/*', (req, res) => {
    res.status(404).json({ message: 'Not Found' });
  });

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  const listenOptions: any = {
    port,
    host: "0.0.0.0",
  };
  
  // Only set reusePort on non-Windows platforms
  if (process.platform !== 'win32') {
    listenOptions.reusePort = true;
  }
  
  server.listen(listenOptions, () => {
    log(`serving on port ${port}`);
  });
})();
