import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcryptjs';
import { altStorage } from './alt-storage.js';

// Configure passport local strategy for alternate auth
passport.use('alt-local', new LocalStrategy(
  {
    usernameField: 'email',
    passwordField: 'password'
  },
  async (email, password, done) => {
    try {
      const user = await altStorage.getUserByEmail(email);
      
      if (!user) {
        return done(null, false, { message: 'Invalid email or password' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      
      if (!isValidPassword) {
        return done(null, false, { message: 'Invalid email or password' });
      }

      // Remove password from user object
      const { password: _, ...userWithoutPassword } = user;
      return done(null, userWithoutPassword as any);
    } catch (error) {
      return done(error);
    }
  }
));

// Serialize user for session
passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await altStorage.getUser(id);
    if (user) {
      const { password: _, ...userWithoutPassword } = user;
      done(null, userWithoutPassword as any);
    } else {
      done(null, false);
    }
  } catch (error) {
    done(error);
  }
});

// Export passport instance
export const altPassport = passport;

// Auth routes for alternate system
export const registerAltAuthRoutes = (app: any) => {
  
  // Login route
  app.post('/alt-api/login', (req: any, res: any, next: any) => {
    passport.authenticate('alt-local', (err: any, user: any, info: any) => {
      if (err) {
        return res.status(500).json({ error: 'Internal server error' });
      }
      if (!user) {
        return res.status(401).json({ error: info?.message || 'Login failed' });
      }
      
      req.logIn(user, (err: any) => {
        if (err) {
          return res.status(500).json({ error: 'Session creation failed' });
        }
        return res.json({ 
          user: {
            id: user.id,
            email: user.email,
            username: user.username,
            role: user.role,
            firstName: user.firstName,
            lastName: user.lastName
          }
        });
      });
    })(req, res, next);
  });

  // Logout route
  app.post('/alt-api/logout', (req: any, res: any) => {
    req.logout((err: any) => {
      if (err) {
        return res.status(500).json({ error: 'Logout failed' });
      }
      req.session.destroy((err: any) => {
        if (err) {
          return res.status(500).json({ error: 'Session destruction failed' });
        }
        res.clearCookie('connect.sid');
        res.json({ message: 'Logged out successfully' });
      });
    });
  });

  // Get current user route
  app.get('/alt-api/user', (req: any, res: any) => {
    if (req.isAuthenticated()) {
      res.json({ 
        user: {
          id: req.user.id,
          email: req.user.email,
          username: req.user.username,
          role: req.user.role,
          firstName: req.user.firstName,
          lastName: req.user.lastName
        }
      });
    } else {
      res.status(401).json({ error: 'Not authenticated' });
    }
  });

  // Compatibility routes - mirror alt-api routes to /api when DATABASE_URL is not set
  if (!process.env.DATABASE_URL) {
    app.post('/api/login', (req: any, res: any, next: any) => {
      passport.authenticate('alt-local', (err: any, user: any, info: any) => {
        if (err) {
          return res.status(500).json({ error: 'Internal server error' });
        }
        if (!user) {
          return res.status(401).json({ error: info?.message || 'Login failed' });
        }
        
        req.logIn(user, (err: any) => {
          if (err) {
            return res.status(500).json({ error: 'Session creation failed' });
          }
          return res.json({ 
            user: {
              id: user.id,
              email: user.email,
              username: user.username,
              role: user.role,
              firstName: user.firstName,
              lastName: user.lastName
            }
          });
        });
      })(req, res, next);
    });


    app.get('/api/user', (req: any, res: any) => {
      if (req.isAuthenticated()) {
        res.json({ 
          user: {
            id: req.user.id,
            email: req.user.email,
            username: req.user.username,
            role: req.user.role,
            firstName: req.user.firstName,
            lastName: req.user.lastName
          }
        });
      } else {
        res.status(401).json({ error: 'Not authenticated' });
      }
    });
  }
};
