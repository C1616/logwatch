import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Projects\FirewallController::overview
 * @see app/Http/Controllers/Projects/FirewallController.php:20
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall'
 */
export const overview = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: overview.url(args, options),
    method: 'get',
})

overview.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/firewall',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\FirewallController::overview
 * @see app/Http/Controllers/Projects/FirewallController.php:20
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall'
 */
overview.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return overview.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\FirewallController::overview
 * @see app/Http/Controllers/Projects/FirewallController.php:20
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall'
 */
overview.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: overview.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\FirewallController::overview
 * @see app/Http/Controllers/Projects/FirewallController.php:20
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall'
 */
overview.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: overview.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\FirewallController::overview
 * @see app/Http/Controllers/Projects/FirewallController.php:20
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall'
 */
    const overviewForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: overview.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\FirewallController::overview
 * @see app/Http/Controllers/Projects/FirewallController.php:20
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall'
 */
        overviewForm.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: overview.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\FirewallController::overview
 * @see app/Http/Controllers/Projects/FirewallController.php:20
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall'
 */
        overviewForm.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: overview.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    overview.form = overviewForm
/**
* @see \App\Http\Controllers\Projects\FirewallController::traffic
 * @see app/Http/Controllers/Projects/FirewallController.php:36
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/traffic'
 */
export const traffic = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: traffic.url(args, options),
    method: 'get',
})

traffic.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/firewall/traffic',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\FirewallController::traffic
 * @see app/Http/Controllers/Projects/FirewallController.php:36
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/traffic'
 */
traffic.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return traffic.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\FirewallController::traffic
 * @see app/Http/Controllers/Projects/FirewallController.php:36
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/traffic'
 */
traffic.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: traffic.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\FirewallController::traffic
 * @see app/Http/Controllers/Projects/FirewallController.php:36
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/traffic'
 */
traffic.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: traffic.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\FirewallController::traffic
 * @see app/Http/Controllers/Projects/FirewallController.php:36
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/traffic'
 */
    const trafficForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: traffic.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\FirewallController::traffic
 * @see app/Http/Controllers/Projects/FirewallController.php:36
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/traffic'
 */
        trafficForm.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: traffic.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\FirewallController::traffic
 * @see app/Http/Controllers/Projects/FirewallController.php:36
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/traffic'
 */
        trafficForm.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: traffic.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    traffic.form = trafficForm
/**
* @see \App\Http\Controllers\Projects\FirewallController::rules
 * @see app/Http/Controllers/Projects/FirewallController.php:53
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules'
 */
export const rules = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: rules.url(args, options),
    method: 'get',
})

rules.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/firewall/rules',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\FirewallController::rules
 * @see app/Http/Controllers/Projects/FirewallController.php:53
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules'
 */
rules.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return rules.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\FirewallController::rules
 * @see app/Http/Controllers/Projects/FirewallController.php:53
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules'
 */
rules.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: rules.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\FirewallController::rules
 * @see app/Http/Controllers/Projects/FirewallController.php:53
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules'
 */
rules.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: rules.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\FirewallController::rules
 * @see app/Http/Controllers/Projects/FirewallController.php:53
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules'
 */
    const rulesForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: rules.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\FirewallController::rules
 * @see app/Http/Controllers/Projects/FirewallController.php:53
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules'
 */
        rulesForm.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: rules.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\FirewallController::rules
 * @see app/Http/Controllers/Projects/FirewallController.php:53
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules'
 */
        rulesForm.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: rules.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    rules.form = rulesForm
/**
* @see \App\Http\Controllers\Projects\FirewallController::audit
 * @see app/Http/Controllers/Projects/FirewallController.php:65
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/audit'
 */
export const audit = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: audit.url(args, options),
    method: 'get',
})

audit.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/{project?}/firewall/audit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Projects\FirewallController::audit
 * @see app/Http/Controllers/Projects/FirewallController.php:65
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/audit'
 */
audit.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return audit.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\FirewallController::audit
 * @see app/Http/Controllers/Projects/FirewallController.php:65
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/audit'
 */
audit.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: audit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Projects\FirewallController::audit
 * @see app/Http/Controllers/Projects/FirewallController.php:65
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/audit'
 */
audit.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: audit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Projects\FirewallController::audit
 * @see app/Http/Controllers/Projects/FirewallController.php:65
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/audit'
 */
    const auditForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: audit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Projects\FirewallController::audit
 * @see app/Http/Controllers/Projects/FirewallController.php:65
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/audit'
 */
        auditForm.get = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: audit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Projects\FirewallController::audit
 * @see app/Http/Controllers/Projects/FirewallController.php:65
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/audit'
 */
        auditForm.head = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: audit.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    audit.form = auditForm
/**
* @see \App\Http\Controllers\Projects\FirewallController::updateSettings
 * @see app/Http/Controllers/Projects/FirewallController.php:87
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/settings'
 */
export const updateSettings = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateSettings.url(args, options),
    method: 'patch',
})

updateSettings.definition = {
    methods: ["patch"],
    url: '/{current_team?}/{project?}/firewall/settings',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Projects\FirewallController::updateSettings
 * @see app/Http/Controllers/Projects/FirewallController.php:87
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/settings'
 */
updateSettings.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return updateSettings.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\FirewallController::updateSettings
 * @see app/Http/Controllers/Projects/FirewallController.php:87
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/settings'
 */
updateSettings.patch = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateSettings.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Projects\FirewallController::updateSettings
 * @see app/Http/Controllers/Projects/FirewallController.php:87
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/settings'
 */
    const updateSettingsForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateSettings.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Projects\FirewallController::updateSettings
 * @see app/Http/Controllers/Projects/FirewallController.php:87
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/settings'
 */
        updateSettingsForm.patch = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateSettings.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateSettings.form = updateSettingsForm
/**
* @see \App\Http\Controllers\Projects\FirewallController::toggleAttackMode
 * @see app/Http/Controllers/Projects/FirewallController.php:105
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/attack-mode'
 */
export const toggleAttackMode = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: toggleAttackMode.url(args, options),
    method: 'post',
})

toggleAttackMode.definition = {
    methods: ["post"],
    url: '/{current_team?}/{project?}/firewall/attack-mode',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Projects\FirewallController::toggleAttackMode
 * @see app/Http/Controllers/Projects/FirewallController.php:105
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/attack-mode'
 */
toggleAttackMode.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return toggleAttackMode.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\FirewallController::toggleAttackMode
 * @see app/Http/Controllers/Projects/FirewallController.php:105
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/attack-mode'
 */
toggleAttackMode.post = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: toggleAttackMode.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Projects\FirewallController::toggleAttackMode
 * @see app/Http/Controllers/Projects/FirewallController.php:105
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/attack-mode'
 */
    const toggleAttackModeForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: toggleAttackMode.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Projects\FirewallController::toggleAttackMode
 * @see app/Http/Controllers/Projects/FirewallController.php:105
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/attack-mode'
 */
        toggleAttackModeForm.post = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: toggleAttackMode.url(args, options),
            method: 'post',
        })
    
    toggleAttackMode.form = toggleAttackModeForm
/**
* @see \App\Http\Controllers\Projects\FirewallController::storeIpRule
 * @see app/Http/Controllers/Projects/FirewallController.php:116
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip'
 */
export const storeIpRule = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeIpRule.url(args, options),
    method: 'post',
})

storeIpRule.definition = {
    methods: ["post"],
    url: '/{current_team?}/{project?}/firewall/rules/ip',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Projects\FirewallController::storeIpRule
 * @see app/Http/Controllers/Projects/FirewallController.php:116
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip'
 */
storeIpRule.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return storeIpRule.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\FirewallController::storeIpRule
 * @see app/Http/Controllers/Projects/FirewallController.php:116
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip'
 */
storeIpRule.post = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeIpRule.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Projects\FirewallController::storeIpRule
 * @see app/Http/Controllers/Projects/FirewallController.php:116
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip'
 */
    const storeIpRuleForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeIpRule.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Projects\FirewallController::storeIpRule
 * @see app/Http/Controllers/Projects/FirewallController.php:116
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip'
 */
        storeIpRuleForm.post = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeIpRule.url(args, options),
            method: 'post',
        })
    
    storeIpRule.form = storeIpRuleForm
/**
* @see \App\Http\Controllers\Projects\FirewallController::destroyIpRule
 * @see app/Http/Controllers/Projects/FirewallController.php:145
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip/{firewall_rule}'
 */
export const destroyIpRule = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, firewall_rule: number | { id: number } } | [current_team: string | { slug: string }, project: string | { slug: string }, firewall_rule: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroyIpRule.url(args, options),
    method: 'delete',
})

destroyIpRule.definition = {
    methods: ["delete"],
    url: '/{current_team?}/{project?}/firewall/rules/ip/{firewall_rule}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Projects\FirewallController::destroyIpRule
 * @see app/Http/Controllers/Projects/FirewallController.php:145
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip/{firewall_rule}'
 */
destroyIpRule.url = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, firewall_rule: number | { id: number } } | [current_team: string | { slug: string }, project: string | { slug: string }, firewall_rule: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                    project: args[1],
                    firewall_rule: args[2],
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
                                firewall_rule: typeof args.firewall_rule === 'object'
                ? args.firewall_rule.id
                : args.firewall_rule,
                }

    return destroyIpRule.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{firewall_rule}', parsedArgs.firewall_rule.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\FirewallController::destroyIpRule
 * @see app/Http/Controllers/Projects/FirewallController.php:145
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip/{firewall_rule}'
 */
destroyIpRule.delete = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, firewall_rule: number | { id: number } } | [current_team: string | { slug: string }, project: string | { slug: string }, firewall_rule: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroyIpRule.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Projects\FirewallController::destroyIpRule
 * @see app/Http/Controllers/Projects/FirewallController.php:145
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip/{firewall_rule}'
 */
    const destroyIpRuleForm = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, firewall_rule: number | { id: number } } | [current_team: string | { slug: string }, project: string | { slug: string }, firewall_rule: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroyIpRule.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Projects\FirewallController::destroyIpRule
 * @see app/Http/Controllers/Projects/FirewallController.php:145
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip/{firewall_rule}'
 */
        destroyIpRuleForm.delete = (args: { current_team?: string | { slug: string }, project?: string | { slug: string }, firewall_rule: number | { id: number } } | [current_team: string | { slug: string }, project: string | { slug: string }, firewall_rule: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroyIpRule.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroyIpRule.form = destroyIpRuleForm
const FirewallController = { overview, traffic, rules, audit, updateSettings, toggleAttackMode, storeIpRule, destroyIpRule }

export default FirewallController