import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Projects\FirewallController::update
 * @see app/Http/Controllers/Projects/FirewallController.php:87
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/settings'
 */
export const update = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/{current_team?}/{project?}/firewall/settings',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Projects\FirewallController::update
 * @see app/Http/Controllers/Projects/FirewallController.php:87
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/settings'
 */
update.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return update.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\FirewallController::update
 * @see app/Http/Controllers/Projects/FirewallController.php:87
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/settings'
 */
update.patch = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Projects\FirewallController::update
 * @see app/Http/Controllers/Projects/FirewallController.php:87
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/settings'
 */
    const updateForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Projects\FirewallController::update
 * @see app/Http/Controllers/Projects/FirewallController.php:87
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/settings'
 */
        updateForm.patch = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const settings = {
    update: Object.assign(update, update),
}

export default settings