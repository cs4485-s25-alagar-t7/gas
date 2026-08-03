import { Request, Response } from 'express';

export const login = (req: Request, res: Response): Response => {
  const { username, password } = req.body;

  if (username === 'admin' && password === 'gasadmin') {
    return res.status(200).json({ message: 'Login successful' });
  } else {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
};
