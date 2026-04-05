import { RoleName } from '../types';

export class Role {
  constructor(
    public readonly id: string,
    public readonly name: RoleName,
    public readonly description: string | null,
  ) {}
}
