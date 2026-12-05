import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/dashboard'
 */
const index1d0d7e3829cda846d4b67a443728f742 = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index1d0d7e3829cda846d4b67a443728f742.url(args, options),
    method: 'get',
})

index1d0d7e3829cda846d4b67a443728f742.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/dashboard',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/dashboard'
 */
index1d0d7e3829cda846d4b67a443728f742.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return index1d0d7e3829cda846d4b67a443728f742.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/dashboard'
 */
index1d0d7e3829cda846d4b67a443728f742.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index1d0d7e3829cda846d4b67a443728f742.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/dashboard'
 */
index1d0d7e3829cda846d4b67a443728f742.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index1d0d7e3829cda846d4b67a443728f742.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/dashboard'
 */
    const index1d0d7e3829cda846d4b67a443728f742Form = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index1d0d7e3829cda846d4b67a443728f742.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/dashboard'
 */
        index1d0d7e3829cda846d4b67a443728f742Form.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index1d0d7e3829cda846d4b67a443728f742.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/dashboard'
 */
        index1d0d7e3829cda846d4b67a443728f742Form.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index1d0d7e3829cda846d4b67a443728f742.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index1d0d7e3829cda846d4b67a443728f742.form = index1d0d7e3829cda846d4b67a443728f742Form
    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/requests'
 */
const indexa9bc236ef5225ae55eab5e2a709fbb74 = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexa9bc236ef5225ae55eab5e2a709fbb74.url(args, options),
    method: 'get',
})

indexa9bc236ef5225ae55eab5e2a709fbb74.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/requests',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/requests'
 */
indexa9bc236ef5225ae55eab5e2a709fbb74.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return indexa9bc236ef5225ae55eab5e2a709fbb74.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/requests'
 */
indexa9bc236ef5225ae55eab5e2a709fbb74.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexa9bc236ef5225ae55eab5e2a709fbb74.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/requests'
 */
indexa9bc236ef5225ae55eab5e2a709fbb74.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: indexa9bc236ef5225ae55eab5e2a709fbb74.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/requests'
 */
    const indexa9bc236ef5225ae55eab5e2a709fbb74Form = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: indexa9bc236ef5225ae55eab5e2a709fbb74.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/requests'
 */
        indexa9bc236ef5225ae55eab5e2a709fbb74Form.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexa9bc236ef5225ae55eab5e2a709fbb74.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/requests'
 */
        indexa9bc236ef5225ae55eab5e2a709fbb74Form.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexa9bc236ef5225ae55eab5e2a709fbb74.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    indexa9bc236ef5225ae55eab5e2a709fbb74.form = indexa9bc236ef5225ae55eab5e2a709fbb74Form
    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/jobs'
 */
const index44bab41e3a7a24886f2cb743b09941d7 = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index44bab41e3a7a24886f2cb743b09941d7.url(args, options),
    method: 'get',
})

index44bab41e3a7a24886f2cb743b09941d7.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/jobs',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/jobs'
 */
index44bab41e3a7a24886f2cb743b09941d7.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return index44bab41e3a7a24886f2cb743b09941d7.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/jobs'
 */
index44bab41e3a7a24886f2cb743b09941d7.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index44bab41e3a7a24886f2cb743b09941d7.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/jobs'
 */
index44bab41e3a7a24886f2cb743b09941d7.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index44bab41e3a7a24886f2cb743b09941d7.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/jobs'
 */
    const index44bab41e3a7a24886f2cb743b09941d7Form = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index44bab41e3a7a24886f2cb743b09941d7.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/jobs'
 */
        index44bab41e3a7a24886f2cb743b09941d7Form.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index44bab41e3a7a24886f2cb743b09941d7.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/jobs'
 */
        index44bab41e3a7a24886f2cb743b09941d7Form.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index44bab41e3a7a24886f2cb743b09941d7.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index44bab41e3a7a24886f2cb743b09941d7.form = index44bab41e3a7a24886f2cb743b09941d7Form
    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/commands'
 */
const index8f8881fc40ba0f19dacb524f1d5a10c6 = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index8f8881fc40ba0f19dacb524f1d5a10c6.url(args, options),
    method: 'get',
})

index8f8881fc40ba0f19dacb524f1d5a10c6.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/commands',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/commands'
 */
index8f8881fc40ba0f19dacb524f1d5a10c6.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return index8f8881fc40ba0f19dacb524f1d5a10c6.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/commands'
 */
index8f8881fc40ba0f19dacb524f1d5a10c6.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index8f8881fc40ba0f19dacb524f1d5a10c6.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/commands'
 */
index8f8881fc40ba0f19dacb524f1d5a10c6.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index8f8881fc40ba0f19dacb524f1d5a10c6.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/commands'
 */
    const index8f8881fc40ba0f19dacb524f1d5a10c6Form = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index8f8881fc40ba0f19dacb524f1d5a10c6.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/commands'
 */
        index8f8881fc40ba0f19dacb524f1d5a10c6Form.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index8f8881fc40ba0f19dacb524f1d5a10c6.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/commands'
 */
        index8f8881fc40ba0f19dacb524f1d5a10c6Form.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index8f8881fc40ba0f19dacb524f1d5a10c6.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index8f8881fc40ba0f19dacb524f1d5a10c6.form = index8f8881fc40ba0f19dacb524f1d5a10c6Form
    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/scheduled-tasks'
 */
const index1de6ad5ce2566c3add04780c73a4483a = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index1de6ad5ce2566c3add04780c73a4483a.url(args, options),
    method: 'get',
})

index1de6ad5ce2566c3add04780c73a4483a.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/scheduled-tasks',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/scheduled-tasks'
 */
index1de6ad5ce2566c3add04780c73a4483a.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return index1de6ad5ce2566c3add04780c73a4483a.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/scheduled-tasks'
 */
index1de6ad5ce2566c3add04780c73a4483a.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index1de6ad5ce2566c3add04780c73a4483a.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/scheduled-tasks'
 */
index1de6ad5ce2566c3add04780c73a4483a.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index1de6ad5ce2566c3add04780c73a4483a.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/scheduled-tasks'
 */
    const index1de6ad5ce2566c3add04780c73a4483aForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index1de6ad5ce2566c3add04780c73a4483a.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/scheduled-tasks'
 */
        index1de6ad5ce2566c3add04780c73a4483aForm.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index1de6ad5ce2566c3add04780c73a4483a.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/scheduled-tasks'
 */
        index1de6ad5ce2566c3add04780c73a4483aForm.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index1de6ad5ce2566c3add04780c73a4483a.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index1de6ad5ce2566c3add04780c73a4483a.form = index1de6ad5ce2566c3add04780c73a4483aForm
    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/exceptions'
 */
const indexa1ec23eebe3053b875ab22f9199b518f = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexa1ec23eebe3053b875ab22f9199b518f.url(args, options),
    method: 'get',
})

indexa1ec23eebe3053b875ab22f9199b518f.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/exceptions',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/exceptions'
 */
indexa1ec23eebe3053b875ab22f9199b518f.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return indexa1ec23eebe3053b875ab22f9199b518f.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/exceptions'
 */
indexa1ec23eebe3053b875ab22f9199b518f.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexa1ec23eebe3053b875ab22f9199b518f.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/exceptions'
 */
indexa1ec23eebe3053b875ab22f9199b518f.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: indexa1ec23eebe3053b875ab22f9199b518f.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/exceptions'
 */
    const indexa1ec23eebe3053b875ab22f9199b518fForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: indexa1ec23eebe3053b875ab22f9199b518f.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/exceptions'
 */
        indexa1ec23eebe3053b875ab22f9199b518fForm.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexa1ec23eebe3053b875ab22f9199b518f.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/exceptions'
 */
        indexa1ec23eebe3053b875ab22f9199b518fForm.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexa1ec23eebe3053b875ab22f9199b518f.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    indexa1ec23eebe3053b875ab22f9199b518f.form = indexa1ec23eebe3053b875ab22f9199b518fForm
    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/queries'
 */
const indexaf926e7ab10002a2e2b2eac906de86de = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexaf926e7ab10002a2e2b2eac906de86de.url(args, options),
    method: 'get',
})

indexaf926e7ab10002a2e2b2eac906de86de.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/queries',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/queries'
 */
indexaf926e7ab10002a2e2b2eac906de86de.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return indexaf926e7ab10002a2e2b2eac906de86de.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/queries'
 */
indexaf926e7ab10002a2e2b2eac906de86de.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexaf926e7ab10002a2e2b2eac906de86de.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/queries'
 */
indexaf926e7ab10002a2e2b2eac906de86de.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: indexaf926e7ab10002a2e2b2eac906de86de.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/queries'
 */
    const indexaf926e7ab10002a2e2b2eac906de86deForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: indexaf926e7ab10002a2e2b2eac906de86de.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/queries'
 */
        indexaf926e7ab10002a2e2b2eac906de86deForm.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexaf926e7ab10002a2e2b2eac906de86de.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/queries'
 */
        indexaf926e7ab10002a2e2b2eac906de86deForm.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexaf926e7ab10002a2e2b2eac906de86de.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    indexaf926e7ab10002a2e2b2eac906de86de.form = indexaf926e7ab10002a2e2b2eac906de86deForm
    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/notifications'
 */
const indexe3ce294c6458d94780c2169fad536017 = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexe3ce294c6458d94780c2169fad536017.url(args, options),
    method: 'get',
})

indexe3ce294c6458d94780c2169fad536017.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/notifications',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/notifications'
 */
indexe3ce294c6458d94780c2169fad536017.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return indexe3ce294c6458d94780c2169fad536017.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/notifications'
 */
indexe3ce294c6458d94780c2169fad536017.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexe3ce294c6458d94780c2169fad536017.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/notifications'
 */
indexe3ce294c6458d94780c2169fad536017.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: indexe3ce294c6458d94780c2169fad536017.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/notifications'
 */
    const indexe3ce294c6458d94780c2169fad536017Form = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: indexe3ce294c6458d94780c2169fad536017.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/notifications'
 */
        indexe3ce294c6458d94780c2169fad536017Form.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexe3ce294c6458d94780c2169fad536017.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/notifications'
 */
        indexe3ce294c6458d94780c2169fad536017Form.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexe3ce294c6458d94780c2169fad536017.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    indexe3ce294c6458d94780c2169fad536017.form = indexe3ce294c6458d94780c2169fad536017Form
    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/uptime'
 */
const indexf0eeca26a1401b99c190c9cfc8159a3d = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexf0eeca26a1401b99c190c9cfc8159a3d.url(args, options),
    method: 'get',
})

indexf0eeca26a1401b99c190c9cfc8159a3d.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/uptime',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/uptime'
 */
indexf0eeca26a1401b99c190c9cfc8159a3d.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return indexf0eeca26a1401b99c190c9cfc8159a3d.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/uptime'
 */
indexf0eeca26a1401b99c190c9cfc8159a3d.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexf0eeca26a1401b99c190c9cfc8159a3d.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/uptime'
 */
indexf0eeca26a1401b99c190c9cfc8159a3d.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: indexf0eeca26a1401b99c190c9cfc8159a3d.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/uptime'
 */
    const indexf0eeca26a1401b99c190c9cfc8159a3dForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: indexf0eeca26a1401b99c190c9cfc8159a3d.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/uptime'
 */
        indexf0eeca26a1401b99c190c9cfc8159a3dForm.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexf0eeca26a1401b99c190c9cfc8159a3d.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/uptime'
 */
        indexf0eeca26a1401b99c190c9cfc8159a3dForm.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexf0eeca26a1401b99c190c9cfc8159a3d.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    indexf0eeca26a1401b99c190c9cfc8159a3d.form = indexf0eeca26a1401b99c190c9cfc8159a3dForm
    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/mail'
 */
const indexecdfdce29830c69b83d66dcfb1cd8967 = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexecdfdce29830c69b83d66dcfb1cd8967.url(args, options),
    method: 'get',
})

indexecdfdce29830c69b83d66dcfb1cd8967.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/mail',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/mail'
 */
indexecdfdce29830c69b83d66dcfb1cd8967.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return indexecdfdce29830c69b83d66dcfb1cd8967.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/mail'
 */
indexecdfdce29830c69b83d66dcfb1cd8967.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexecdfdce29830c69b83d66dcfb1cd8967.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/mail'
 */
indexecdfdce29830c69b83d66dcfb1cd8967.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: indexecdfdce29830c69b83d66dcfb1cd8967.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/mail'
 */
    const indexecdfdce29830c69b83d66dcfb1cd8967Form = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: indexecdfdce29830c69b83d66dcfb1cd8967.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/mail'
 */
        indexecdfdce29830c69b83d66dcfb1cd8967Form.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexecdfdce29830c69b83d66dcfb1cd8967.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/mail'
 */
        indexecdfdce29830c69b83d66dcfb1cd8967Form.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexecdfdce29830c69b83d66dcfb1cd8967.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    indexecdfdce29830c69b83d66dcfb1cd8967.form = indexecdfdce29830c69b83d66dcfb1cd8967Form
    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/outgoing-requests'
 */
const indexed98b40413b3873cfe64df2f8012b024 = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexed98b40413b3873cfe64df2f8012b024.url(args, options),
    method: 'get',
})

indexed98b40413b3873cfe64df2f8012b024.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/outgoing-requests',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/outgoing-requests'
 */
indexed98b40413b3873cfe64df2f8012b024.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return indexed98b40413b3873cfe64df2f8012b024.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/outgoing-requests'
 */
indexed98b40413b3873cfe64df2f8012b024.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexed98b40413b3873cfe64df2f8012b024.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/outgoing-requests'
 */
indexed98b40413b3873cfe64df2f8012b024.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: indexed98b40413b3873cfe64df2f8012b024.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/outgoing-requests'
 */
    const indexed98b40413b3873cfe64df2f8012b024Form = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: indexed98b40413b3873cfe64df2f8012b024.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/outgoing-requests'
 */
        indexed98b40413b3873cfe64df2f8012b024Form.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexed98b40413b3873cfe64df2f8012b024.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/outgoing-requests'
 */
        indexed98b40413b3873cfe64df2f8012b024Form.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexed98b40413b3873cfe64df2f8012b024.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    indexed98b40413b3873cfe64df2f8012b024.form = indexed98b40413b3873cfe64df2f8012b024Form
    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/users'
 */
const index4e96dc1167b436598fc99834b12a33ef = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index4e96dc1167b436598fc99834b12a33ef.url(args, options),
    method: 'get',
})

index4e96dc1167b436598fc99834b12a33ef.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/users',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/users'
 */
index4e96dc1167b436598fc99834b12a33ef.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return index4e96dc1167b436598fc99834b12a33ef.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/users'
 */
index4e96dc1167b436598fc99834b12a33ef.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index4e96dc1167b436598fc99834b12a33ef.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/users'
 */
index4e96dc1167b436598fc99834b12a33ef.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index4e96dc1167b436598fc99834b12a33ef.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/users'
 */
    const index4e96dc1167b436598fc99834b12a33efForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index4e96dc1167b436598fc99834b12a33ef.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/users'
 */
        index4e96dc1167b436598fc99834b12a33efForm.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index4e96dc1167b436598fc99834b12a33ef.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/users'
 */
        index4e96dc1167b436598fc99834b12a33efForm.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index4e96dc1167b436598fc99834b12a33ef.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index4e96dc1167b436598fc99834b12a33ef.form = index4e96dc1167b436598fc99834b12a33efForm
    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/security'
 */
const indexd861612fc918a726d8ac0e1ae7bc16e7 = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexd861612fc918a726d8ac0e1ae7bc16e7.url(args, options),
    method: 'get',
})

indexd861612fc918a726d8ac0e1ae7bc16e7.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/security',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/security'
 */
indexd861612fc918a726d8ac0e1ae7bc16e7.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return indexd861612fc918a726d8ac0e1ae7bc16e7.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/security'
 */
indexd861612fc918a726d8ac0e1ae7bc16e7.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexd861612fc918a726d8ac0e1ae7bc16e7.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/security'
 */
indexd861612fc918a726d8ac0e1ae7bc16e7.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: indexd861612fc918a726d8ac0e1ae7bc16e7.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/security'
 */
    const indexd861612fc918a726d8ac0e1ae7bc16e7Form = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: indexd861612fc918a726d8ac0e1ae7bc16e7.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/security'
 */
        indexd861612fc918a726d8ac0e1ae7bc16e7Form.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexd861612fc918a726d8ac0e1ae7bc16e7.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/security'
 */
        indexd861612fc918a726d8ac0e1ae7bc16e7Form.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexd861612fc918a726d8ac0e1ae7bc16e7.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    indexd861612fc918a726d8ac0e1ae7bc16e7.form = indexd861612fc918a726d8ac0e1ae7bc16e7Form
    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/cache'
 */
const indexd7b4e5d13e7e68db5435345935b30d5c = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexd7b4e5d13e7e68db5435345935b30d5c.url(args, options),
    method: 'get',
})

indexd7b4e5d13e7e68db5435345935b30d5c.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/cache',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/cache'
 */
indexd7b4e5d13e7e68db5435345935b30d5c.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return indexd7b4e5d13e7e68db5435345935b30d5c.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/cache'
 */
indexd7b4e5d13e7e68db5435345935b30d5c.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexd7b4e5d13e7e68db5435345935b30d5c.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/cache'
 */
indexd7b4e5d13e7e68db5435345935b30d5c.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: indexd7b4e5d13e7e68db5435345935b30d5c.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/cache'
 */
    const indexd7b4e5d13e7e68db5435345935b30d5cForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: indexd7b4e5d13e7e68db5435345935b30d5c.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/cache'
 */
        indexd7b4e5d13e7e68db5435345935b30d5cForm.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexd7b4e5d13e7e68db5435345935b30d5c.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/cache'
 */
        indexd7b4e5d13e7e68db5435345935b30d5cForm.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: indexd7b4e5d13e7e68db5435345935b30d5c.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    indexd7b4e5d13e7e68db5435345935b30d5c.form = indexd7b4e5d13e7e68db5435345935b30d5cForm
    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/logs'
 */
const index527649b160e4b9fe43a6a25ac5aa37f2 = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index527649b160e4b9fe43a6a25ac5aa37f2.url(args, options),
    method: 'get',
})

index527649b160e4b9fe43a6a25ac5aa37f2.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/logs',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/logs'
 */
index527649b160e4b9fe43a6a25ac5aa37f2.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return index527649b160e4b9fe43a6a25ac5aa37f2.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/logs'
 */
index527649b160e4b9fe43a6a25ac5aa37f2.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index527649b160e4b9fe43a6a25ac5aa37f2.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/logs'
 */
index527649b160e4b9fe43a6a25ac5aa37f2.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index527649b160e4b9fe43a6a25ac5aa37f2.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/logs'
 */
    const index527649b160e4b9fe43a6a25ac5aa37f2Form = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index527649b160e4b9fe43a6a25ac5aa37f2.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/logs'
 */
        index527649b160e4b9fe43a6a25ac5aa37f2Form.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index527649b160e4b9fe43a6a25ac5aa37f2.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::index
 * @see app/Http/Controllers/Projects/RecordController.php:29
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/logs'
 */
        index527649b160e4b9fe43a6a25ac5aa37f2Form.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index527649b160e4b9fe43a6a25ac5aa37f2.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index527649b160e4b9fe43a6a25ac5aa37f2.form = index527649b160e4b9fe43a6a25ac5aa37f2Form

export const index = {
    '/{current_team?}/{project?}/dashboard': index1d0d7e3829cda846d4b67a443728f742,
    '/{current_team?}/{project?}/requests': indexa9bc236ef5225ae55eab5e2a709fbb74,
    '/{current_team?}/{project?}/jobs': index44bab41e3a7a24886f2cb743b09941d7,
    '/{current_team?}/{project?}/commands': index8f8881fc40ba0f19dacb524f1d5a10c6,
    '/{current_team?}/{project?}/scheduled-tasks': index1de6ad5ce2566c3add04780c73a4483a,
    '/{current_team?}/{project?}/exceptions': indexa1ec23eebe3053b875ab22f9199b518f,
    '/{current_team?}/{project?}/queries': indexaf926e7ab10002a2e2b2eac906de86de,
    '/{current_team?}/{project?}/notifications': indexe3ce294c6458d94780c2169fad536017,
    '/{current_team?}/{project?}/uptime': indexf0eeca26a1401b99c190c9cfc8159a3d,
    '/{current_team?}/{project?}/mail': indexecdfdce29830c69b83d66dcfb1cd8967,
    '/{current_team?}/{project?}/outgoing-requests': indexed98b40413b3873cfe64df2f8012b024,
    '/{current_team?}/{project?}/users': index4e96dc1167b436598fc99834b12a33ef,
    '/{current_team?}/{project?}/security': indexd861612fc918a726d8ac0e1ae7bc16e7,
    '/{current_team?}/{project?}/cache': indexd7b4e5d13e7e68db5435345935b30d5c,
    '/{current_team?}/{project?}/logs': index527649b160e4b9fe43a6a25ac5aa37f2,
}

/**
* @see \App\Http\Controllers\Projects\RecordController::showDetails
 * @see app/Http/Controllers/Projects/RecordController.php:154
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/requests/routes/{hash}'
 */
export const showDetails = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showDetails.url(args, options),
    method: 'get',
})

showDetails.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/requests/routes/{hash}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::showDetails
 * @see app/Http/Controllers/Projects/RecordController.php:154
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/requests/routes/{hash}'
 */
showDetails.url = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                    hash: args[2],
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
                                hash: args.hash,
                }

    return showDetails.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{hash}', parsedArgs.hash.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::showDetails
 * @see app/Http/Controllers/Projects/RecordController.php:154
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/requests/routes/{hash}'
 */
showDetails.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showDetails.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::showDetails
 * @see app/Http/Controllers/Projects/RecordController.php:154
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/requests/routes/{hash}'
 */
showDetails.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showDetails.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::showDetails
 * @see app/Http/Controllers/Projects/RecordController.php:154
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/requests/routes/{hash}'
 */
    const showDetailsForm = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showDetails.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::showDetails
 * @see app/Http/Controllers/Projects/RecordController.php:154
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/requests/routes/{hash}'
 */
        showDetailsForm.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showDetails.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::showDetails
 * @see app/Http/Controllers/Projects/RecordController.php:154
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/requests/routes/{hash}'
 */
        showDetailsForm.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showDetails.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showDetails.form = showDetailsForm
/**
* @see \App\Http\Controllers\Projects\RecordController::showOccurrence
 * @see app/Http/Controllers/Projects/RecordController.php:268
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/records/{record}'
 */
export const showOccurrence = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, record: number | { id: number } } | [current_team: string | { slug: string }, project: string | { slug: string }, record: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showOccurrence.url(args, options),
    method: 'get',
})

showOccurrence.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/records/{record}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::showOccurrence
 * @see app/Http/Controllers/Projects/RecordController.php:268
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/records/{record}'
 */
showOccurrence.url = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, record: number | { id: number } } | [current_team: string | { slug: string }, project: string | { slug: string }, record: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                    record: args[2],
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
                                record: typeof args.record === 'object'
                ? args.record.id
                : args.record,
                }

    return showOccurrence.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{record}', parsedArgs.record.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::showOccurrence
 * @see app/Http/Controllers/Projects/RecordController.php:268
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/records/{record}'
 */
showOccurrence.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, record: number | { id: number } } | [current_team: string | { slug: string }, project: string | { slug: string }, record: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showOccurrence.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::showOccurrence
 * @see app/Http/Controllers/Projects/RecordController.php:268
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/records/{record}'
 */
showOccurrence.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, record: number | { id: number } } | [current_team: string | { slug: string }, project: string | { slug: string }, record: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showOccurrence.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::showOccurrence
 * @see app/Http/Controllers/Projects/RecordController.php:268
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/records/{record}'
 */
    const showOccurrenceForm = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, record: number | { id: number } } | [current_team: string | { slug: string }, project: string | { slug: string }, record: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showOccurrence.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::showOccurrence
 * @see app/Http/Controllers/Projects/RecordController.php:268
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/records/{record}'
 */
        showOccurrenceForm.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, record: number | { id: number } } | [current_team: string | { slug: string }, project: string | { slug: string }, record: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showOccurrence.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::showOccurrence
 * @see app/Http/Controllers/Projects/RecordController.php:268
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/records/{record}'
 */
        showOccurrenceForm.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, record: number | { id: number } } | [current_team: string | { slug: string }, project: string | { slug: string }, record: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showOccurrence.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showOccurrence.form = showOccurrenceForm
/**
* @see \App\Http\Controllers\Projects\RecordController::showJobDetails
 * @see app/Http/Controllers/Projects/RecordController.php:159
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/jobs/types/{hash}'
 */
export const showJobDetails = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showJobDetails.url(args, options),
    method: 'get',
})

showJobDetails.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/jobs/types/{hash}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::showJobDetails
 * @see app/Http/Controllers/Projects/RecordController.php:159
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/jobs/types/{hash}'
 */
showJobDetails.url = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                    hash: args[2],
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
                                hash: args.hash,
                }

    return showJobDetails.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{hash}', parsedArgs.hash.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::showJobDetails
 * @see app/Http/Controllers/Projects/RecordController.php:159
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/jobs/types/{hash}'
 */
showJobDetails.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showJobDetails.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::showJobDetails
 * @see app/Http/Controllers/Projects/RecordController.php:159
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/jobs/types/{hash}'
 */
showJobDetails.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showJobDetails.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::showJobDetails
 * @see app/Http/Controllers/Projects/RecordController.php:159
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/jobs/types/{hash}'
 */
    const showJobDetailsForm = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showJobDetails.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::showJobDetails
 * @see app/Http/Controllers/Projects/RecordController.php:159
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/jobs/types/{hash}'
 */
        showJobDetailsForm.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showJobDetails.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::showJobDetails
 * @see app/Http/Controllers/Projects/RecordController.php:159
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/jobs/types/{hash}'
 */
        showJobDetailsForm.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showJobDetails.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showJobDetails.form = showJobDetailsForm
/**
* @see \App\Http\Controllers\Projects\RecordController::showCommandDetails
 * @see app/Http/Controllers/Projects/RecordController.php:174
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/commands/types/{hash}'
 */
export const showCommandDetails = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showCommandDetails.url(args, options),
    method: 'get',
})

showCommandDetails.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/commands/types/{hash}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::showCommandDetails
 * @see app/Http/Controllers/Projects/RecordController.php:174
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/commands/types/{hash}'
 */
showCommandDetails.url = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                    hash: args[2],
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
                                hash: args.hash,
                }

    return showCommandDetails.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{hash}', parsedArgs.hash.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::showCommandDetails
 * @see app/Http/Controllers/Projects/RecordController.php:174
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/commands/types/{hash}'
 */
showCommandDetails.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showCommandDetails.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::showCommandDetails
 * @see app/Http/Controllers/Projects/RecordController.php:174
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/commands/types/{hash}'
 */
showCommandDetails.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showCommandDetails.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::showCommandDetails
 * @see app/Http/Controllers/Projects/RecordController.php:174
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/commands/types/{hash}'
 */
    const showCommandDetailsForm = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showCommandDetails.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::showCommandDetails
 * @see app/Http/Controllers/Projects/RecordController.php:174
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/commands/types/{hash}'
 */
        showCommandDetailsForm.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showCommandDetails.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::showCommandDetails
 * @see app/Http/Controllers/Projects/RecordController.php:174
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/commands/types/{hash}'
 */
        showCommandDetailsForm.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showCommandDetails.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showCommandDetails.form = showCommandDetailsForm
/**
* @see \App\Http\Controllers\Projects\RecordController::showScheduledTaskDetails
 * @see app/Http/Controllers/Projects/RecordController.php:179
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/scheduled-tasks/tasks/{hash}'
 */
export const showScheduledTaskDetails = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showScheduledTaskDetails.url(args, options),
    method: 'get',
})

showScheduledTaskDetails.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/scheduled-tasks/tasks/{hash}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::showScheduledTaskDetails
 * @see app/Http/Controllers/Projects/RecordController.php:179
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/scheduled-tasks/tasks/{hash}'
 */
showScheduledTaskDetails.url = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                    hash: args[2],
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
                                hash: args.hash,
                }

    return showScheduledTaskDetails.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{hash}', parsedArgs.hash.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::showScheduledTaskDetails
 * @see app/Http/Controllers/Projects/RecordController.php:179
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/scheduled-tasks/tasks/{hash}'
 */
showScheduledTaskDetails.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showScheduledTaskDetails.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::showScheduledTaskDetails
 * @see app/Http/Controllers/Projects/RecordController.php:179
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/scheduled-tasks/tasks/{hash}'
 */
showScheduledTaskDetails.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showScheduledTaskDetails.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::showScheduledTaskDetails
 * @see app/Http/Controllers/Projects/RecordController.php:179
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/scheduled-tasks/tasks/{hash}'
 */
    const showScheduledTaskDetailsForm = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showScheduledTaskDetails.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::showScheduledTaskDetails
 * @see app/Http/Controllers/Projects/RecordController.php:179
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/scheduled-tasks/tasks/{hash}'
 */
        showScheduledTaskDetailsForm.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showScheduledTaskDetails.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::showScheduledTaskDetails
 * @see app/Http/Controllers/Projects/RecordController.php:179
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/scheduled-tasks/tasks/{hash}'
 */
        showScheduledTaskDetailsForm.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showScheduledTaskDetails.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showScheduledTaskDetails.form = showScheduledTaskDetailsForm
/**
* @see \App\Http\Controllers\Projects\RecordController::showExceptionDetails
 * @see app/Http/Controllers/Projects/RecordController.php:164
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/exceptions/types/{hash}'
 */
export const showExceptionDetails = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showExceptionDetails.url(args, options),
    method: 'get',
})

showExceptionDetails.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/exceptions/types/{hash}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::showExceptionDetails
 * @see app/Http/Controllers/Projects/RecordController.php:164
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/exceptions/types/{hash}'
 */
showExceptionDetails.url = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                    hash: args[2],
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
                                hash: args.hash,
                }

    return showExceptionDetails.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{hash}', parsedArgs.hash.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::showExceptionDetails
 * @see app/Http/Controllers/Projects/RecordController.php:164
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/exceptions/types/{hash}'
 */
showExceptionDetails.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showExceptionDetails.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::showExceptionDetails
 * @see app/Http/Controllers/Projects/RecordController.php:164
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/exceptions/types/{hash}'
 */
showExceptionDetails.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showExceptionDetails.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::showExceptionDetails
 * @see app/Http/Controllers/Projects/RecordController.php:164
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/exceptions/types/{hash}'
 */
    const showExceptionDetailsForm = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showExceptionDetails.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::showExceptionDetails
 * @see app/Http/Controllers/Projects/RecordController.php:164
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/exceptions/types/{hash}'
 */
        showExceptionDetailsForm.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showExceptionDetails.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::showExceptionDetails
 * @see app/Http/Controllers/Projects/RecordController.php:164
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/exceptions/types/{hash}'
 */
        showExceptionDetailsForm.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showExceptionDetails.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showExceptionDetails.form = showExceptionDetailsForm
/**
* @see \App\Http\Controllers\Projects\RecordController::showQueryDetails
 * @see app/Http/Controllers/Projects/RecordController.php:169
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/queries/statements/{hash}'
 */
export const showQueryDetails = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showQueryDetails.url(args, options),
    method: 'get',
})

showQueryDetails.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/queries/statements/{hash}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::showQueryDetails
 * @see app/Http/Controllers/Projects/RecordController.php:169
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/queries/statements/{hash}'
 */
showQueryDetails.url = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                    hash: args[2],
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
                                hash: args.hash,
                }

    return showQueryDetails.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{hash}', parsedArgs.hash.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::showQueryDetails
 * @see app/Http/Controllers/Projects/RecordController.php:169
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/queries/statements/{hash}'
 */
showQueryDetails.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showQueryDetails.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::showQueryDetails
 * @see app/Http/Controllers/Projects/RecordController.php:169
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/queries/statements/{hash}'
 */
showQueryDetails.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showQueryDetails.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::showQueryDetails
 * @see app/Http/Controllers/Projects/RecordController.php:169
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/queries/statements/{hash}'
 */
    const showQueryDetailsForm = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showQueryDetails.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::showQueryDetails
 * @see app/Http/Controllers/Projects/RecordController.php:169
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/queries/statements/{hash}'
 */
        showQueryDetailsForm.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showQueryDetails.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::showQueryDetails
 * @see app/Http/Controllers/Projects/RecordController.php:169
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/queries/statements/{hash}'
 */
        showQueryDetailsForm.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showQueryDetails.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showQueryDetails.form = showQueryDetailsForm
/**
* @see \App\Http\Controllers\Projects\RecordController::showNotificationDetails
 * @see app/Http/Controllers/Projects/RecordController.php:184
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/notifications/channels/{hash}'
 */
export const showNotificationDetails = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showNotificationDetails.url(args, options),
    method: 'get',
})

showNotificationDetails.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/notifications/channels/{hash}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::showNotificationDetails
 * @see app/Http/Controllers/Projects/RecordController.php:184
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/notifications/channels/{hash}'
 */
showNotificationDetails.url = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                    hash: args[2],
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
                                hash: args.hash,
                }

    return showNotificationDetails.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{hash}', parsedArgs.hash.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::showNotificationDetails
 * @see app/Http/Controllers/Projects/RecordController.php:184
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/notifications/channels/{hash}'
 */
showNotificationDetails.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showNotificationDetails.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::showNotificationDetails
 * @see app/Http/Controllers/Projects/RecordController.php:184
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/notifications/channels/{hash}'
 */
showNotificationDetails.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showNotificationDetails.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::showNotificationDetails
 * @see app/Http/Controllers/Projects/RecordController.php:184
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/notifications/channels/{hash}'
 */
    const showNotificationDetailsForm = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showNotificationDetails.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::showNotificationDetails
 * @see app/Http/Controllers/Projects/RecordController.php:184
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/notifications/channels/{hash}'
 */
        showNotificationDetailsForm.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showNotificationDetails.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::showNotificationDetails
 * @see app/Http/Controllers/Projects/RecordController.php:184
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/notifications/channels/{hash}'
 */
        showNotificationDetailsForm.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showNotificationDetails.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showNotificationDetails.form = showNotificationDetailsForm
/**
* @see \App\Http\Controllers\Projects\RecordController::showMailDetails
 * @see app/Http/Controllers/Projects/RecordController.php:189
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/mail/mailables/{hash}'
 */
export const showMailDetails = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showMailDetails.url(args, options),
    method: 'get',
})

showMailDetails.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/mail/mailables/{hash}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::showMailDetails
 * @see app/Http/Controllers/Projects/RecordController.php:189
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/mail/mailables/{hash}'
 */
showMailDetails.url = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                    hash: args[2],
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
                                hash: args.hash,
                }

    return showMailDetails.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{hash}', parsedArgs.hash.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::showMailDetails
 * @see app/Http/Controllers/Projects/RecordController.php:189
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/mail/mailables/{hash}'
 */
showMailDetails.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showMailDetails.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::showMailDetails
 * @see app/Http/Controllers/Projects/RecordController.php:189
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/mail/mailables/{hash}'
 */
showMailDetails.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showMailDetails.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::showMailDetails
 * @see app/Http/Controllers/Projects/RecordController.php:189
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/mail/mailables/{hash}'
 */
    const showMailDetailsForm = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showMailDetails.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::showMailDetails
 * @see app/Http/Controllers/Projects/RecordController.php:189
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/mail/mailables/{hash}'
 */
        showMailDetailsForm.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showMailDetails.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::showMailDetails
 * @see app/Http/Controllers/Projects/RecordController.php:189
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/mail/mailables/{hash}'
 */
        showMailDetailsForm.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showMailDetails.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showMailDetails.form = showMailDetailsForm
/**
* @see \App\Http\Controllers\Projects\RecordController::showOutgoingRequestDetails
 * @see app/Http/Controllers/Projects/RecordController.php:194
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/outgoing-requests/destinations/{hash}'
 */
export const showOutgoingRequestDetails = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showOutgoingRequestDetails.url(args, options),
    method: 'get',
})

showOutgoingRequestDetails.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/outgoing-requests/destinations/{hash}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::showOutgoingRequestDetails
 * @see app/Http/Controllers/Projects/RecordController.php:194
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/outgoing-requests/destinations/{hash}'
 */
showOutgoingRequestDetails.url = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                    hash: args[2],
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
                                hash: args.hash,
                }

    return showOutgoingRequestDetails.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{hash}', parsedArgs.hash.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::showOutgoingRequestDetails
 * @see app/Http/Controllers/Projects/RecordController.php:194
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/outgoing-requests/destinations/{hash}'
 */
showOutgoingRequestDetails.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showOutgoingRequestDetails.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::showOutgoingRequestDetails
 * @see app/Http/Controllers/Projects/RecordController.php:194
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/outgoing-requests/destinations/{hash}'
 */
showOutgoingRequestDetails.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showOutgoingRequestDetails.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::showOutgoingRequestDetails
 * @see app/Http/Controllers/Projects/RecordController.php:194
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/outgoing-requests/destinations/{hash}'
 */
    const showOutgoingRequestDetailsForm = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showOutgoingRequestDetails.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::showOutgoingRequestDetails
 * @see app/Http/Controllers/Projects/RecordController.php:194
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/outgoing-requests/destinations/{hash}'
 */
        showOutgoingRequestDetailsForm.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showOutgoingRequestDetails.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::showOutgoingRequestDetails
 * @see app/Http/Controllers/Projects/RecordController.php:194
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/outgoing-requests/destinations/{hash}'
 */
        showOutgoingRequestDetailsForm.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showOutgoingRequestDetails.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showOutgoingRequestDetails.form = showOutgoingRequestDetailsForm
/**
* @see \App\Http\Controllers\Projects\RecordController::showUserDetails
 * @see app/Http/Controllers/Projects/RecordController.php:199
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/users/identifiers/{hash}'
 */
export const showUserDetails = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showUserDetails.url(args, options),
    method: 'get',
})

showUserDetails.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/users/identifiers/{hash}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::showUserDetails
 * @see app/Http/Controllers/Projects/RecordController.php:199
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/users/identifiers/{hash}'
 */
showUserDetails.url = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                    hash: args[2],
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
                                hash: args.hash,
                }

    return showUserDetails.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{hash}', parsedArgs.hash.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::showUserDetails
 * @see app/Http/Controllers/Projects/RecordController.php:199
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/users/identifiers/{hash}'
 */
showUserDetails.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showUserDetails.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::showUserDetails
 * @see app/Http/Controllers/Projects/RecordController.php:199
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/users/identifiers/{hash}'
 */
showUserDetails.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showUserDetails.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::showUserDetails
 * @see app/Http/Controllers/Projects/RecordController.php:199
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/users/identifiers/{hash}'
 */
    const showUserDetailsForm = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showUserDetails.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::showUserDetails
 * @see app/Http/Controllers/Projects/RecordController.php:199
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/users/identifiers/{hash}'
 */
        showUserDetailsForm.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showUserDetails.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::showUserDetails
 * @see app/Http/Controllers/Projects/RecordController.php:199
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/users/identifiers/{hash}'
 */
        showUserDetailsForm.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showUserDetails.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showUserDetails.form = showUserDetailsForm
/**
* @see \App\Http\Controllers\Projects\RecordController::showSecurityDetails
 * @see app/Http/Controllers/Projects/RecordController.php:208
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/security/threats/{hash}'
 */
export const showSecurityDetails = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showSecurityDetails.url(args, options),
    method: 'get',
})

showSecurityDetails.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/security/threats/{hash}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\RecordController::showSecurityDetails
 * @see app/Http/Controllers/Projects/RecordController.php:208
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/security/threats/{hash}'
 */
showSecurityDetails.url = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                    hash: args[2],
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
                                hash: args.hash,
                }

    return showSecurityDetails.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{hash}', parsedArgs.hash.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\RecordController::showSecurityDetails
 * @see app/Http/Controllers/Projects/RecordController.php:208
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/security/threats/{hash}'
 */
showSecurityDetails.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showSecurityDetails.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\RecordController::showSecurityDetails
 * @see app/Http/Controllers/Projects/RecordController.php:208
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/security/threats/{hash}'
 */
showSecurityDetails.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showSecurityDetails.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\RecordController::showSecurityDetails
 * @see app/Http/Controllers/Projects/RecordController.php:208
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/security/threats/{hash}'
 */
    const showSecurityDetailsForm = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showSecurityDetails.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\RecordController::showSecurityDetails
 * @see app/Http/Controllers/Projects/RecordController.php:208
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/security/threats/{hash}'
 */
        showSecurityDetailsForm.get = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showSecurityDetails.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\RecordController::showSecurityDetails
 * @see app/Http/Controllers/Projects/RecordController.php:208
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/security/threats/{hash}'
 */
        showSecurityDetailsForm.head = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, hash: string | number } | [current_team: string | { slug: string }, project: string | { slug: string }, hash: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showSecurityDetails.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showSecurityDetails.form = showSecurityDetailsForm
const RecordController = { index, showDetails, showOccurrence, showJobDetails, showCommandDetails, showScheduledTaskDetails, showExceptionDetails, showQueryDetails, showNotificationDetails, showMailDetails, showOutgoingRequestDetails, showUserDetails, showSecurityDetails }

export default RecordController