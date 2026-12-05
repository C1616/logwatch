import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../wayfinder'
import rules357ee9 from './rules'
import settings from './settings'
import attackMode from './attack-mode'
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
const firewall = {
    overview: Object.assign(overview, overview),
traffic: Object.assign(traffic, traffic),
rules: Object.assign(rules, rules357ee9),
audit: Object.assign(audit, audit),
settings: Object.assign(settings, settings),
attackMode: Object.assign(attackMode, attackMode),
}

export default firewall