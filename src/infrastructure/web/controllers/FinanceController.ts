import { Request, Response } from 'express';
import { FinanceRecordUseCase } from '../../../application/ports/inbound';
import { UserRepositoryPort } from '../../../application/ports/outbound';
import { NotFoundError } from '../../../domain/errors';

interface FinanceControllerDeps {
  financeRecordService: FinanceRecordUseCase;
  userRepository: UserRepositoryPort;
}

export class FinanceController {
  private financeService: FinanceRecordUseCase;
  private userRepo: UserRepositoryPort;

  constructor({ financeRecordService, userRepository }: FinanceControllerDeps) {
    this.financeService = financeRecordService;
    this.userRepo = userRepository;
  }

  private async getRequestingUser(req: Request) {
    const userId = (req as any).user.userId;
    const user = await this.userRepo.findById(userId);
    if (!user) throw new NotFoundError('User', userId);
    return user;
  }

  createRecord = async (req: Request, res: Response): Promise<void> => {
    const userId = (req as any).user.userId;
    const record = await this.financeService.createRecord(req.body, userId);
    res.status(201).json(record);
  };

  getRecord = async (req: Request, res: Response): Promise<void> => {
    const user = await this.getRequestingUser(req);
    const record = await this.financeService.getRecordById(req.params.id as string, user);
    res.status(200).json(record);
  };

  listRecords = async (req: Request, res: Response): Promise<void> => {
    const user = await this.getRequestingUser(req);
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 30;
    const filters = {
      type: req.query.type as any,
      category: req.query.category as string,
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
      search: req.query.search as string,
      sortBy: (req.query.sortBy as any) || 'date',
      sortOrder: (req.query.sortOrder as any) || 'desc',
    };
    const result = await this.financeService.listRecords(filters, { page, limit }, user);
    res.status(200).json(result);
  };

  updateRecord = async (req: Request, res: Response): Promise<void> => {
    const user = await this.getRequestingUser(req);
    const record = await this.financeService.updateRecord(req.params.id as string, req.body, user);
    res.status(200).json(record);
  };

  deleteRecord = async (req: Request, res: Response): Promise<void> => {
    const user = await this.getRequestingUser(req);
    await this.financeService.deleteRecord(req.params.id as string, user);
    res.status(204).send();
  };
}
