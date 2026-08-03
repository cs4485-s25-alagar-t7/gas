import express, { Request, Response } from 'express';

const router = express.Router();

router.options('*', (_req: Request, res: Response) => {
    res.sendStatus(200);
});

router.post('/login', (req: Request, res: Response): void => {
    console.log('Received login request');
    console.log('Request body:', req.body);
    console.log('Request headers:', req.headers);
    
    const { username, password } = req.body;
    console.log('Login attempt:', { username, password });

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
        console.log('Login successful');
        console.log('Session:', req.session);
        res.json({ 
            success: true,
            message: 'Login successful',
            user: { username }
        });
    } else {
        console.log('Login failed - Invalid credentials');
        console.log('Received:', { username, password });
        res.status(401).json({ 
            success: false,
            message: 'Invalid credentials'
        });
    }
});

router.post('/logout', (req: Request, res: Response): void => {
    if (req.session) {
        req.session.destroy((err: unknown) => {
            if (err) {
                console.error('Logout error:', err);
                res.status(500).json({ 
                    success: false,
                    message: 'Error during logout'
                });
                return;
            }
            res.clearCookie('connect.sid', {
                path: '/',
                domain: 'localhost',
                httpOnly: true,
                secure: false,
                sameSite: 'none'
            });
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
});

router.get('/check-auth', (req: Request, res: Response): void => {
    res.json({ 
        isAuthenticated: !!req.session.isAuthenticated,
        user: req.session.user || null
    });
});

export default router;
