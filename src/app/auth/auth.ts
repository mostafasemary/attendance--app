import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

interface LoginDto {
  email: string;
  password: string;
  deviceId: string;
}

interface ActivateAccountDto {
  universityEmail: string;
  universityCode: string;
  newPassword: string;
  deviceId: string;
}

interface TokenDto {
  accessToken?: string | null;
  refreshToken?: string | null;
  deviceId?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private readonly baseUrl = environment.apiUrl;

  private readonly accessTokenKey = 'access_token';
  private readonly refreshTokenKey = 'refresh_token';
  private readonly deviceIdKey = 'device_id';

  constructor(private readonly http: HttpClient) {}

  login(payload: LoginDto): Observable<TokenDto> {
    const url = `${this.baseUrl}/api/Auth/Login`;
    return this.http.post<TokenDto>(url, payload).pipe(
      tap((tokens: TokenDto) => this.storeTokens(tokens, payload.deviceId)),
      catchError((error) => throwError(() => error))
    );
  }

  activateAccount(payload: ActivateAccountDto): Observable<unknown> {
    const url = `${this.baseUrl}/api/Auth/activate`;
    return this.http.post(url, payload).pipe(
      catchError((error) => throwError(() => error))
    );
  }

  refreshToken(): Observable<TokenDto> {
    const currentTokens = this.getStoredTokens();

    if (!currentTokens.refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }

    const url = `${this.baseUrl}/api/Auth/refresh-token`;
    return this.http.post<TokenDto>(url, currentTokens).pipe(
      tap((tokens: TokenDto) =>
        this.storeTokens(tokens, currentTokens.deviceId ?? undefined)
      ),
      catchError((error) => throwError(() => error))
    );
  }

  getAccessToken(): string | null {
    if (!this.hasStorage()) {
      return null;
    }
    return localStorage.getItem(this.accessTokenKey);
  }

  getRefreshToken(): string | null {
    if (!this.hasStorage()) {
      return null;
    }
    return localStorage.getItem(this.refreshTokenKey);
  }

  getDeviceId(): string | null {
    if (!this.hasStorage()) {
      return null;
    }
    return localStorage.getItem(this.deviceIdKey);
  }

  isLoggedIn(): boolean {
    return !!this.getAccessToken();
  }

  logout(): void {
    if (!this.hasStorage()) {
      return;
    }
    localStorage.removeItem(this.accessTokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    localStorage.removeItem(this.deviceIdKey);
  }

  private getStoredTokens(): TokenDto {
    return {
      accessToken: this.getAccessToken(),
      refreshToken: this.getRefreshToken(),
      deviceId: this.getDeviceId(),
    };
  }

  private storeTokens(tokens: TokenDto, deviceId?: string): void {
    if (!this.hasStorage()) {
      return;
    }
    if (tokens.accessToken) {
      localStorage.setItem(this.accessTokenKey, tokens.accessToken);
    }
    if (tokens.refreshToken) {
      localStorage.setItem(this.refreshTokenKey, tokens.refreshToken);
    }
    if (deviceId) {
      localStorage.setItem(this.deviceIdKey, deviceId);
    }
  }

  private hasStorage(): boolean {
    return typeof globalThis !== 'undefined' && 'localStorage' in globalThis;
  }
}
