import bcrypt from 'bcryptjs';
import { PasswordHasherPort } from '../../application/ports/outbound';

const SALT_ROUNDS = 12;

interface BcryptPasswordHasherDeps {}

export class BcryptPasswordHasher implements PasswordHasherPort {
  constructor(_deps?: BcryptPasswordHasherDeps) {}

  async hash(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  async compare(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}
