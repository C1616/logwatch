import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Projects\GitlabConnectionController::callback
 * @see app/Http/Controllers/Projects/GitlabConnectionController.php:31
 * @route '/gitlab/callback'
 */
export const callback = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: callback.url(options),
    method: 'get',
})

callback.definition = {
    methods: ["get","head"],
    url: '/gitlab/callback',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\GitlabConnectionController::callback
 * @see app/Http/Controllers/Projects/GitlabConnectionController.php:31
 * @route '/gitlab/callback'
 */
callback.url = (options?: RouteQueryOptions) => {
    return callback.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\GitlabConnectionController::callback
 * @see app/Http/Controllers/Projects/GitlabConnectionController.php:31
 * @route '/gitlab/callback'
 */
callback.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: callback.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\GitlabConnectionController::callback
 * @see app/Http/Controllers/Projects/GitlabConnectionController.php:31
 * @route '/gitlab/callback'
 */
callback.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: callback.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\GitlabConnectionController::callback
 * @see app/Http/Controllers/Projects/GitlabConnectionController.php:31
 * @route '/gitlab/callback'
 */
    const callbackForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: callback.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\GitlabConnectionController::callback
 * @see app/Http/Controllers/Projects/GitlabConnectionController.php:31
 * @route '/gitlab/callback'
 */
        callbackForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: callback.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\GitlabConnectionController::callback
 * @see app/Http/Controllers/Projects/GitlabConnectionController.php:31
 * @route '/gitlab/callback'
 */
        callbackForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: callback.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    callback.form = callbackForm
/**
* @see \App\Http\Controllers\Projects\GitlabConnectionController::connect
 * @see app/Http/Controllers/Projects/GitlabConnectionController.php:15
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/gitlab/connect'
 */
export const connect = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: connect.url(args, options),
    method: 'get',
})

connect.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/gitlab/connect',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\GitlabConnectionController::connect
 * @see app/Http/Controllers/Projects/GitlabConnectionController.php:15
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/gitlab/connect'
 */
connect.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return connect.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\GitlabConnectionController::connect
 * @see app/Http/Controllers/Projects/GitlabConnectionController.php:15
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/gitlab/connect'
 */
connect.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: connect.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\GitlabConnectionController::connect
 * @see app/Http/Controllers/Projects/GitlabConnectionController.php:15
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/gitlab/connect'
 */
connect.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: connect.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\GitlabConnectionController::connect
 * @see app/Http/Controllers/Projects/GitlabConnectionController.php:15
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/gitlab/connect'
 */
    const connectForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: connect.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\GitlabConnectionController::connect
 * @see app/Http/Controllers/Projects/GitlabConnectionController.php:15
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/gitlab/connect'
 */
        connectForm.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: connect.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\GitlabConnectionController::connect
 * @see app/Http/Controllers/Projects/GitlabConnectionController.php:15
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/gitlab/connect'
 */
        connectForm.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: connect.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    connect.form = connectForm
const gitlab = {
    callback: Object.assign(callback, callback),
connect: Object.assign(connect, connect),
}

export default gitlab