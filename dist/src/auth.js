const EDITOR_ROLES = ['editor', 'admin', 'super_admin'];
const ADMIN_ROLES = ['admin', 'super_admin'];
/**
 * JWT imzasını doğrular ve kullanıcıyı döner.
 * Token geçersizse Fastify 401 fırlatır.
 */
export async function getVerifiedUser(request) {
    await request.jwtVerify();
    return request.user;
}
/**
 * Belirtilen rollerden birini gerektiren guard.
 * Permission sistemi de kontrol edilir — ikisinden biri yeterliyse erişim açılır.
 */
export async function requireRole(request, roles, ctx) {
    const user = await getVerifiedUser(request);
    const { allowed } = await ctx.coreApi.checkPermission({
        userId: user.sub,
        resource: 'content',
        action: 'write',
    });
    if (!allowed && !roles.includes(user.role)) {
        throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    }
}
export { EDITOR_ROLES, ADMIN_ROLES };
//# sourceMappingURL=auth.js.map