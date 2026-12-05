import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Projects\ProjectController::update
 * @see app/Http/Controllers/Projects/ProjectController.php:15
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}'
 */
export const update = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/{current_team?}/{project?}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Projects\ProjectController::update
 * @see app/Http/Controllers/Projects/ProjectController.php:15
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}'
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
* @see \App\Http\Controllers\Projects\ProjectController::update
 * @see app/Http/Controllers/Projects/ProjectController.php:15
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}'
 */
update.patch = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Projects\ProjectController::update
 * @see app/Http/Controllers/Projects/ProjectController.php:15
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}'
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
* @see \App\Http\Controllers\Projects\ProjectController::update
 * @see app/Http/Controllers/Projects/ProjectController.php:15
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}'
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
/**
* @see \App\Http\Controllers\Projects\ProjectController::updateCloudflare
 * @see app/Http/Controllers/Projects/ProjectController.php:48
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/cloudflare'
 */
export const updateCloudflare = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateCloudflare.url(args, options),
    method: 'patch',
})

updateCloudflare.definition = {
    methods: ["patch"],
    url: '/{current_team?}/{project?}/cloudflare',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Projects\ProjectController::updateCloudflare
 * @see app/Http/Controllers/Projects/ProjectController.php:48
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/cloudflare'
 */
updateCloudflare.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return updateCloudflare.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\ProjectController::updateCloudflare
 * @see app/Http/Controllers/Projects/ProjectController.php:48
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/cloudflare'
 */
updateCloudflare.patch = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateCloudflare.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Projects\ProjectController::updateCloudflare
 * @see app/Http/Controllers/Projects/ProjectController.php:48
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/cloudflare'
 */
    const updateCloudflareForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateCloudflare.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Projects\ProjectController::updateCloudflare
 * @see app/Http/Controllers/Projects/ProjectController.php:48
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/cloudflare'
 */
        updateCloudflareForm.patch = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateCloudflare.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateCloudflare.form = updateCloudflareForm
/**
* @see \App\Http\Controllers\Projects\ProjectController::updateAiSettings
 * @see app/Http/Controllers/Projects/ProjectController.php:83
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/settings/ai'
 */
export const updateAiSettings = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateAiSettings.url(args, options),
    method: 'patch',
})

updateAiSettings.definition = {
    methods: ["patch"],
    url: '/{current_team?}/{project?}/settings/ai',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Projects\ProjectController::updateAiSettings
 * @see app/Http/Controllers/Projects/ProjectController.php:83
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/settings/ai'
 */
updateAiSettings.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return updateAiSettings.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\ProjectController::updateAiSettings
 * @see app/Http/Controllers/Projects/ProjectController.php:83
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/settings/ai'
 */
updateAiSettings.patch = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateAiSettings.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Projects\ProjectController::updateAiSettings
 * @see app/Http/Controllers/Projects/ProjectController.php:83
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/settings/ai'
 */
    const updateAiSettingsForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateAiSettings.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Projects\ProjectController::updateAiSettings
 * @see app/Http/Controllers/Projects/ProjectController.php:83
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/settings/ai'
 */
        updateAiSettingsForm.patch = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateAiSettings.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateAiSettings.form = updateAiSettingsForm
/**
* @see \App\Http\Controllers\Projects\ProjectController::updateContinuousMonitoring
 * @see app/Http/Controllers/Projects/ProjectController.php:119
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/continuous-monitoring'
 */
export const updateContinuousMonitoring = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateContinuousMonitoring.url(args, options),
    method: 'patch',
})

updateContinuousMonitoring.definition = {
    methods: ["patch"],
    url: '/{current_team?}/{project?}/continuous-monitoring',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Projects\ProjectController::updateContinuousMonitoring
 * @see app/Http/Controllers/Projects/ProjectController.php:119
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/continuous-monitoring'
 */
updateContinuousMonitoring.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return updateContinuousMonitoring.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\ProjectController::updateContinuousMonitoring
 * @see app/Http/Controllers/Projects/ProjectController.php:119
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/continuous-monitoring'
 */
updateContinuousMonitoring.patch = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateContinuousMonitoring.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Projects\ProjectController::updateContinuousMonitoring
 * @see app/Http/Controllers/Projects/ProjectController.php:119
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/continuous-monitoring'
 */
    const updateContinuousMonitoringForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateContinuousMonitoring.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Projects\ProjectController::updateContinuousMonitoring
 * @see app/Http/Controllers/Projects/ProjectController.php:119
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/continuous-monitoring'
 */
        updateContinuousMonitoringForm.patch = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateContinuousMonitoring.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateContinuousMonitoring.form = updateContinuousMonitoringForm
/**
* @see \App\Http\Controllers\Projects\ProjectController::destroy
 * @see app/Http/Controllers/Projects/ProjectController.php:40
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}'
 */
export const destroy = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/{current_team?}/{project?}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Projects\ProjectController::destroy
 * @see app/Http/Controllers/Projects/ProjectController.php:40
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}'
 */
destroy.url = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions) => {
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

    return destroy.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\ProjectController::destroy
 * @see app/Http/Controllers/Projects/ProjectController.php:40
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}'
 */
destroy.delete = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Projects\ProjectController::destroy
 * @see app/Http/Controllers/Projects/ProjectController.php:40
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}'
 */
    const destroyForm = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Projects\ProjectController::destroy
 * @see app/Http/Controllers/Projects/ProjectController.php:40
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}'
 */
        destroyForm.delete = (args?: { current_team?: string | { slug: string }, project?: string | { slug: string } } | [current_team: string | { slug: string }, project: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
/**
* @see \App\Http\Controllers\Projects\ProjectController::store
 * @see app/Http/Controllers/Projects/ProjectController.php:141
 * @param current_team - Default: '$currentTeam'
 * @route '/{current_team?}/projects'
 */
export const store = (args?: { current_team?: string | { slug: string } } | [current_team: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/{current_team?}/projects',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Projects\ProjectController::store
 * @see app/Http/Controllers/Projects/ProjectController.php:141
 * @param current_team - Default: '$currentTeam'
 * @route '/{current_team?}/projects'
 */
store.url = (args?: { current_team?: string | { slug: string } } | [current_team: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { current_team: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'slug' in args) {
            args = { current_team: args.slug }
        }
    
    if (Array.isArray(args)) {
        args = {
                    current_team: args[0],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "current_team",
        ])

    const parsedArgs = {
                        current_team: (typeof args?.current_team === 'object'
                ? args.current_team.slug
                : args?.current_team) ?? '$currentTeam',
                }

    return store.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Projects\ProjectController::store
 * @see app/Http/Controllers/Projects/ProjectController.php:141
 * @param current_team - Default: '$currentTeam'
 * @route '/{current_team?}/projects'
 */
store.post = (args?: { current_team?: string | { slug: string } } | [current_team: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Projects\ProjectController::store
 * @see app/Http/Controllers/Projects/ProjectController.php:141
 * @param current_team - Default: '$currentTeam'
 * @route '/{current_team?}/projects'
 */
    const storeForm = (args?: { current_team?: string | { slug: string } } | [current_team: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Projects\ProjectController::store
 * @see app/Http/Controllers/Projects/ProjectController.php:141
 * @param current_team - Default: '$currentTeam'
 * @route '/{current_team?}/projects'
 */
        storeForm.post = (args?: { current_team?: string | { slug: string } } | [current_team: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const ProjectController = { update, updateCloudflare, updateAiSettings, updateContinuousMonitoring, destroy, store }

export default ProjectController