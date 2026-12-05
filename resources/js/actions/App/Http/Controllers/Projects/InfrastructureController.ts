import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Projects\InfrastructureController::index
 * @see app/Http/Controllers/Projects/InfrastructureController.php:33
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure'
 */
export const index = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/infrastructure',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\InfrastructureController::index
 * @see app/Http/Controllers/Projects/InfrastructureController.php:33
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure'
 */
index.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "current_team",
            "project",
        ])

    const parsedArgs = {
                        current_team: (typeof args?.current_team === 'object'
                ? args.current_team.slug
                : args?.current_team) ?? '$currentTeam',
                                project: (typeof args?.project === 'object'
                ? args.project.slug
                : args?.project) ?? '$currentTeam',
                }

    return index.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\InfrastructureController::index
 * @see app/Http/Controllers/Projects/InfrastructureController.php:33
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure'
 */
index.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\InfrastructureController::index
 * @see app/Http/Controllers/Projects/InfrastructureController.php:33
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure'
 */
index.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\InfrastructureController::index
 * @see app/Http/Controllers/Projects/InfrastructureController.php:33
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure'
 */
    const indexForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\InfrastructureController::index
 * @see app/Http/Controllers/Projects/InfrastructureController.php:33
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure'
 */
        indexForm.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\InfrastructureController::index
 * @see app/Http/Controllers/Projects/InfrastructureController.php:33
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure'
 */
        indexForm.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\Projects\InfrastructureController::connectCloudflare
 * @see app/Http/Controllers/Projects/InfrastructureController.php:50
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure/cloudflare'
 */
export const connectCloudflare = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: connectCloudflare.url(args, options),
    method: 'post',
})

connectCloudflare.definition = {
    methods: ["post"],
    url: '/{current_team?}/{project?}/infrastructure/cloudflare',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Projects\InfrastructureController::connectCloudflare
 * @see app/Http/Controllers/Projects/InfrastructureController.php:50
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure/cloudflare'
 */
connectCloudflare.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "current_team",
            "project",
        ])

    const parsedArgs = {
                        current_team: (typeof args?.current_team === 'object'
                ? args.current_team.slug
                : args?.current_team) ?? '$currentTeam',
                                project: (typeof args?.project === 'object'
                ? args.project.slug
                : args?.project) ?? '$currentTeam',
                }

    return connectCloudflare.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\InfrastructureController::connectCloudflare
 * @see app/Http/Controllers/Projects/InfrastructureController.php:50
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure/cloudflare'
 */
connectCloudflare.post = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: connectCloudflare.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Projects\InfrastructureController::connectCloudflare
 * @see app/Http/Controllers/Projects/InfrastructureController.php:50
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure/cloudflare'
 */
    const connectCloudflareForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: connectCloudflare.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Projects\InfrastructureController::connectCloudflare
 * @see app/Http/Controllers/Projects/InfrastructureController.php:50
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure/cloudflare'
 */
        connectCloudflareForm.post = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: connectCloudflare.url(args, options),
            method: 'post',
        })
    
    connectCloudflare.form = connectCloudflareForm
/**
* @see \App\Http\Controllers\Projects\InfrastructureController::disconnect
 * @see app/Http/Controllers/Projects/InfrastructureController.php:75
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure/{provider}'
 */
export const disconnect = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, provider: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, provider: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: disconnect.url(args, options),
    method: 'delete',
})

disconnect.definition = {
    methods: ["delete"],
    url: '/{current_team?}/{project?}/infrastructure/{provider}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Projects\InfrastructureController::disconnect
 * @see app/Http/Controllers/Projects/InfrastructureController.php:75
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure/{provider}'
 */
disconnect.url = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, provider: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, provider: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                    provider: args[2],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "current_team",
            "project",
        ])

    const parsedArgs = {
                        current_team: (typeof args.current_team === 'object'
                ? args.current_team.slug
                : args.current_team) ?? '$currentTeam',
                                project: (typeof args.project === 'object'
                ? args.project.slug
                : args.project) ?? '$currentTeam',
                                provider: args.provider,
                }

    return disconnect.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{provider}', parsedArgs.provider.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\InfrastructureController::disconnect
 * @see app/Http/Controllers/Projects/InfrastructureController.php:75
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure/{provider}'
 */
disconnect.delete = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, provider: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, provider: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: disconnect.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Projects\InfrastructureController::disconnect
 * @see app/Http/Controllers/Projects/InfrastructureController.php:75
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure/{provider}'
 */
    const disconnectForm = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, provider: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, provider: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: disconnect.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Projects\InfrastructureController::disconnect
 * @see app/Http/Controllers/Projects/InfrastructureController.php:75
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/infrastructure/{provider}'
 */
        disconnectForm.delete = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, provider: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, provider: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: disconnect.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    disconnect.form = disconnectForm
const InfrastructureController = { index, connectCloudflare, disconnect }

export default InfrastructureController