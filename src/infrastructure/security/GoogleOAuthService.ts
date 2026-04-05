import { OAuth2Client } from 'google-auth-library';
import { OAuthProviderPort } from '../../application/ports/outbound';
import { config } from '../config';
import { UnauthorizedError } from '../../domain/errors';

interface GoogleOAuthServiceDeps {}

export class GoogleOAuthService implements OAuthProviderPort {
  private client: OAuth2Client;

  constructor(_deps?: GoogleOAuthServiceDeps) {
    this.client = new OAuth2Client(
      config.google.clientId,
      config.google.clientSecret,
      config.google.redirectUri,
    );
  }

  getAuthUrl(redirectUri: string): string {
    return this.client.generateAuthUrl({
      access_type: 'offline',
      scope: ['openid', 'email', 'profile'],
      redirect_uri: redirectUri,
    });
  }

  async exchangeCode(code: string, redirectUri: string): Promise<{
    email: string;
    firstName: string;
    lastName: string;
    oauthId: string;
    provider: string;
  }> {
    try {
      const { tokens } = await this.client.getToken({
        code,
        redirect_uri: redirectUri,
      });

      if (!tokens.id_token) {
        throw new UnauthorizedError('Failed to get ID token from Google.');
      }

      const ticket = await this.client.verifyIdToken({
        idToken: tokens.id_token,
        audience: config.google.clientId,
      });

      const payload = ticket.getPayload();
      if (!payload || !payload.email) {
        throw new UnauthorizedError('Failed to get user info from Google.');
      }

      return {
        email: payload.email,
        firstName: payload.given_name || '',
        lastName: payload.family_name || '',
        oauthId: payload.sub,
        provider: 'google',
      };
    } catch (error: any) {
      if (error instanceof UnauthorizedError) throw error;
      throw new UnauthorizedError(`Google OAuth2 error: ${error.message}`);
    }
  }
}
