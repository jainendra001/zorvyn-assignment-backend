import jwt from 'jsonwebtoken';
import { TokenProviderPort } from '../../application/ports/outbound';
import { RoleName } from '../../domain/types';
import { config } from '../config';

interface JwtPayload {
  userId: string;
  roles: RoleName[];
}

interface JwtTokenServiceDeps {}

export class JwtTokenService implements TokenProviderPort {
  constructor(_deps?: JwtTokenServiceDeps) {}

  generateToken(payload: { userId: string; roles: RoleName[] }): string {
    return jwt.sign(
      { userId: payload.userId, roles: payload.roles },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn as any }
    );
  }

  verifyToken(token: string): { userId: string; roles: RoleName[] } {
    const decoded = jwt.verify(token, config.jwt.secret) as JwtPayload;
    return { userId: decoded.userId, roles: decoded.roles };
  }
}
