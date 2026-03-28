import type { FastifyRequest } from 'fastify';
import type { AppContext } from '@module-cms/sdk';
interface JwtPayload {
    sub: string;
    email: string;
    role: string;
    iat: number;
    exp: number;
}
declare module 'fastify' {
    interface FastifyRequest {
        user: JwtPayload;
        jwtVerify(): Promise<void>;
    }
}
declare const EDITOR_ROLES: readonly ["editor", "admin", "super_admin"];
declare const ADMIN_ROLES: readonly ["admin", "super_admin"];
/**
 * JWT imzasını doğrular ve kullanıcıyı döner.
 * Token geçersizse Fastify 401 fırlatır.
 */
export declare function getVerifiedUser(request: FastifyRequest): Promise<JwtPayload>;
/**
 * Belirtilen rollerden birini gerektiren guard.
 * Permission sistemi de kontrol edilir — ikisinden biri yeterliyse erişim açılır.
 */
export declare function requireRole(request: FastifyRequest, roles: readonly string[], ctx: AppContext): Promise<void>;
export { EDITOR_ROLES, ADMIN_ROLES };
