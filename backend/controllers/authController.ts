import { Request, Response } from 'express';

declare module 'express-session' {
  interface SessionData {
    isAuthenticated?: boolean;
    user?: { username: string };
  }
}

export const login = (req: Request, res: Response): void => {
  console.log('Login attempt:', req.body);
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ 
      success: false, 
      message: 'Username and password are required' 
    });
    return;
  }

  if (username === 'admin' && password === 'gasadmin') {
    req.session.isAuthenticated = true;
    req.session.user = { username };
    console.log('Login successful for user:', username);
    res.json({ 
      success: true, 
      message: 'Login successful',
      user: { username } 
    });
  } else {
    console.log('Login failed for user:', username);
    res.status(401).json({ 
      success: false, 
      message: 'Invalid credentials' 
    });
  }
};

export const logout = (req: Request, res: Response): void => {
  console.log('Logout request for session:', req.session.id);
  if (req.session) {
    req.session.destroy(err => {
      if (err) {
        console.error('Logout error:', err);
        res.status(500).json({ 
          success: false, 
          message: 'Error during logout' 
        });
        return;
      }
      res.clearCookie('connect.sid');
      res.json({ 
        success: true, 
        message: 'Logged out successfully' 
      });
    });
  } else {
    res.json({ 
      success: true, 
      message: 'Already logged out' 
    });
  }
};

export const checkAuth = (req: Request, res: Response): void => {
  console.log('Check auth session:', req.session);
  const isAuthenticated = !!req.session.isAuthenticated;
  console.log('Is authenticated:', isAuthenticated);
  res.json({ 
    isAuthenticated,
    user: req.session.user || null 
  });
};
