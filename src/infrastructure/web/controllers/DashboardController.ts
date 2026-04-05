import { Request, Response } from 'express';
import { DashboardUseCase } from '../../../application/ports/inbound';
import { UserRepositoryPort } from '../../../application/ports/outbound';
import { NotFoundError } from '../../../domain/errors';

interface DashboardControllerDeps {
  dashboardService: DashboardUseCase;
  userRepository: UserRepositoryPort;
}

export class DashboardController {
  private dashboardService: DashboardUseCase;
  private userRepo: UserRepositoryPort;

  constructor({ dashboardService, userRepository }: DashboardControllerDeps) {
    this.dashboardService = dashboardService;
    this.userRepo = userRepository;
  }

  private async getRequestingUser(req: Request) {
    const userId = (req as any).user.userId;
    const user = await this.userRepo.findById(userId);
    if (!user) throw new NotFoundError('User', userId);
    return user;
  }

  getSummary = async (req: Request, res: Response): Promise<void> => {
    const user = await this.getRequestingUser(req);
    const dateRange = {
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
    };
    const summary = await this.dashboardService.getSummary(dateRange, user);
    res.status(200).json(summary);
  };

  getCategoryTotals = async (req: Request, res: Response): Promise<void> => {
    const user = await this.getRequestingUser(req);
    const dateRange = {
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
    };
    const totals = await this.dashboardService.getCategoryTotals(dateRange, req.query.type as string, user);
    res.status(200).json(totals);
  };

  getTrends = async (req: Request, res: Response): Promise<void> => {
    const user = await this.getRequestingUser(req);
    const period = (req.query.period as 'monthly' | 'weekly') || 'monthly';
    const months = parseInt(req.query.months as string) || 12;
    const trends = await this.dashboardService.getTrends(period, months, user);
    res.status(200).json(trends);
  };

  getRecentActivity = async (req: Request, res: Response): Promise<void> => {
    const user = await this.getRequestingUser(req);
    const limit = parseInt(req.query.limit as string) || 10;
    const records = await this.dashboardService.getRecentActivity(limit, user);
    res.status(200).json(records);
  };
}
