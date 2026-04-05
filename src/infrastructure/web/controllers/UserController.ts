import { Request, Response } from 'express';
import { UserManagementUseCase } from '../../../application/ports/inbound';

interface UserControllerDeps {
  userService: UserManagementUseCase;
}

export class UserController {
  private userService: UserManagementUseCase;

  constructor({ userService }: UserControllerDeps) {
    this.userService = userService;
  }

  listUsers = async (req: Request, res: Response): Promise<void> => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 30;
    const search = req.query.search as string | undefined;
    const result = await this.userService.listUsers({ page, limit }, search);
    res.status(200).json(result);
  };

  getUserById = async (req: Request, res: Response): Promise<void> => {
    const user = await this.userService.getUserById(req.params.id as string);
    res.status(200).json(user);
  };

  updateUser = async (req: Request, res: Response): Promise<void> => {
    const user = await this.userService.updateUser(req.params.id as string, req.body);
    res.status(200).json(user);
  };

  updateUserStatus = async (req: Request, res: Response): Promise<void> => {
    const user = await this.userService.updateUserStatus(req.params.id as string, req.body.status);
    res.status(200).json(user);
  };

  assignRoles = async (req: Request, res: Response): Promise<void> => {
    const user = await this.userService.assignRoles(req.params.id as string, req.body.roles);
    res.status(200).json(user);
  };
}
