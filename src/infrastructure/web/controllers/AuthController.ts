import { Request, Response } from 'express';
import { AuthUseCase } from '../../../application/ports/inbound';

interface AuthControllerDeps {
  authService: AuthUseCase;
}

export class AuthController {
  private authService: AuthUseCase;

  constructor({ authService }: AuthControllerDeps) {
    this.authService = authService;
  }

  register = async (req: Request, res: Response): Promise<void> => {
    const user = await this.authService.register(req.body);
    res.status(201).json(user);
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const result = await this.authService.login(req.body);
    res.status(200).json(result);
  };

  oauthLogin = async (req: Request, res: Response): Promise<void> => {
    const result = await this.authService.oauthLogin(req.body);
    res.status(200).json(result);
  };

  getMe = async (req: Request, res: Response): Promise<void> => {
    const userId = (req as any).user.userId;
    const user = await this.authService.getMe(userId);
    res.status(200).json(user);
  };
}
