export default (plugin) => {
    const originalRegister = plugin.controllers.auth.register;

    plugin.controllers.auth.register = async (ctx) => {
        // Pegamos o role_type e removemos do corpo para o Strapi não reclamar de "parâmetro inválido"
        const { role_type, ...rest } = ctx.request.body;
        ctx.request.body = rest;

        // Chamamos a função original de registro com os campos padrão (username, email, password)
        await originalRegister(ctx);

        // Se o registro funcionou e temos um role_type, atualizamos o usuário no banco
        if (ctx.response.status === 200 && role_type) {
            const { user } = ctx.response.body;

            // No Strapi 5 usamos strapi.db.query ou entityService
            await strapi.query('plugin::users-permissions.user').update({
                where: { id: user.id },
                data: { role_type },
            });

            // Atualizamos o objeto na resposta
            ctx.response.body.user.role_type = role_type;
        }
    };

    return plugin;
};
