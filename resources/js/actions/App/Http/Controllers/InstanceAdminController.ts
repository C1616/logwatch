import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\InstanceAdminController::show
 * @see app/Http/Controllers/InstanceAdminController.php:14
 * @route '/admin'
 */
export const show = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/admin',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InstanceAdminController::show
 * @see app/Http/Controllers/InstanceAdminController.php:14
 * @route '/admin'
 */
show.url = (options?: RouteQueryOptions) => {
    return show.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstanceAdminController::show
 * @see app/Http/Controllers/InstanceAdminController.php:14
 * @route '/admin'
 */
show.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\InstanceAdminController::show
 * @see app/Http/Controllers/InstanceAdminController.php:14
 * @route '/admin'
 */
show.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\InstanceAdminController::show
 * @see app/Http/Controllers/InstanceAdminController.php:14
 * @route '/admin'
 */
    const showForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\InstanceAdminController::show
 * @see app/Http/Controllers/InstanceAdminController.php:14
 * @route '/admin'
 */
        showForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\InstanceAdminController::show
 * @see app/Http/Controllers/InstanceAdminController.php:14
 * @route '/admin'
 */
        showForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
/**
* @see \App\Http\Controllers\InstanceAdminController::updateGithub
 * @see app/Http/Controllers/InstanceAdminController.php:72
 * @route '/admin/github'
 */
export const updateGithub = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateGithub.url(options),
    method: 'patch',
})

updateGithub.definition = {
    methods: ["patch"],
    url: '/admin/github',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstanceAdminController::updateGithub
 * @see app/Http/Controllers/InstanceAdminController.php:72
 * @route '/admin/github'
 */
updateGithub.url = (options?: RouteQueryOptions) => {
    return updateGithub.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstanceAdminController::updateGithub
 * @see app/Http/Controllers/InstanceAdminController.php:72
 * @route '/admin/github'
 */
updateGithub.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateGithub.url(options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstanceAdminController::updateGithub
 * @see app/Http/Controllers/InstanceAdminController.php:72
 * @route '/admin/github'
 */
    const updateGithubForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateGithub.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstanceAdminController::updateGithub
 * @see app/Http/Controllers/InstanceAdminController.php:72
 * @route '/admin/github'
 */
        updateGithubForm.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateGithub.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateGithub.form = updateGithubForm
/**
* @see \App\Http\Controllers\InstanceAdminController::updateGitlab
 * @see app/Http/Controllers/InstanceAdminController.php:93
 * @route '/admin/gitlab'
 */
export const updateGitlab = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateGitlab.url(options),
    method: 'patch',
})

updateGitlab.definition = {
    methods: ["patch"],
    url: '/admin/gitlab',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstanceAdminController::updateGitlab
 * @see app/Http/Controllers/InstanceAdminController.php:93
 * @route '/admin/gitlab'
 */
updateGitlab.url = (options?: RouteQueryOptions) => {
    return updateGitlab.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstanceAdminController::updateGitlab
 * @see app/Http/Controllers/InstanceAdminController.php:93
 * @route '/admin/gitlab'
 */
updateGitlab.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateGitlab.url(options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstanceAdminController::updateGitlab
 * @see app/Http/Controllers/InstanceAdminController.php:93
 * @route '/admin/gitlab'
 */
    const updateGitlabForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateGitlab.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstanceAdminController::updateGitlab
 * @see app/Http/Controllers/InstanceAdminController.php:93
 * @route '/admin/gitlab'
 */
        updateGitlabForm.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateGitlab.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateGitlab.form = updateGitlabForm
/**
* @see \App\Http\Controllers\InstanceAdminController::updateLipila
 * @see app/Http/Controllers/InstanceAdminController.php:116
 * @route '/admin/lipila'
 */
export const updateLipila = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateLipila.url(options),
    method: 'patch',
})

updateLipila.definition = {
    methods: ["patch"],
    url: '/admin/lipila',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstanceAdminController::updateLipila
 * @see app/Http/Controllers/InstanceAdminController.php:116
 * @route '/admin/lipila'
 */
updateLipila.url = (options?: RouteQueryOptions) => {
    return updateLipila.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstanceAdminController::updateLipila
 * @see app/Http/Controllers/InstanceAdminController.php:116
 * @route '/admin/lipila'
 */
updateLipila.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateLipila.url(options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstanceAdminController::updateLipila
 * @see app/Http/Controllers/InstanceAdminController.php:116
 * @route '/admin/lipila'
 */
    const updateLipilaForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateLipila.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstanceAdminController::updateLipila
 * @see app/Http/Controllers/InstanceAdminController.php:116
 * @route '/admin/lipila'
 */
        updateLipilaForm.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateLipila.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateLipila.form = updateLipilaForm
/**
* @see \App\Http\Controllers\InstanceAdminController::updateAiDefault
 * @see app/Http/Controllers/InstanceAdminController.php:142
 * @route '/admin/ai'
 */
export const updateAiDefault = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateAiDefault.url(options),
    method: 'patch',
})

updateAiDefault.definition = {
    methods: ["patch"],
    url: '/admin/ai',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstanceAdminController::updateAiDefault
 * @see app/Http/Controllers/InstanceAdminController.php:142
 * @route '/admin/ai'
 */
updateAiDefault.url = (options?: RouteQueryOptions) => {
    return updateAiDefault.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstanceAdminController::updateAiDefault
 * @see app/Http/Controllers/InstanceAdminController.php:142
 * @route '/admin/ai'
 */
updateAiDefault.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateAiDefault.url(options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstanceAdminController::updateAiDefault
 * @see app/Http/Controllers/InstanceAdminController.php:142
 * @route '/admin/ai'
 */
    const updateAiDefaultForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateAiDefault.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstanceAdminController::updateAiDefault
 * @see app/Http/Controllers/InstanceAdminController.php:142
 * @route '/admin/ai'
 */
        updateAiDefaultForm.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateAiDefault.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateAiDefault.form = updateAiDefaultForm
/**
* @see \App\Http\Controllers\InstanceAdminController::updatePlan
 * @see app/Http/Controllers/InstanceAdminController.php:55
 * @route '/admin/plans/{plan}'
 */
export const updatePlan = (args: { plan: number | { id: number } } | [plan: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updatePlan.url(args, options),
    method: 'patch',
})

updatePlan.definition = {
    methods: ["patch"],
    url: '/admin/plans/{plan}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstanceAdminController::updatePlan
 * @see app/Http/Controllers/InstanceAdminController.php:55
 * @route '/admin/plans/{plan}'
 */
updatePlan.url = (args: { plan: number | { id: number } } | [plan: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { plan: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { plan: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    plan: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        plan: typeof args.plan === 'object'
                ? args.plan.id
                : args.plan,
                }

    return updatePlan.definition.url
            .replace('{plan}', parsedArgs.plan.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstanceAdminController::updatePlan
 * @see app/Http/Controllers/InstanceAdminController.php:55
 * @route '/admin/plans/{plan}'
 */
updatePlan.patch = (args: { plan: number | { id: number } } | [plan: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updatePlan.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstanceAdminController::updatePlan
 * @see app/Http/Controllers/InstanceAdminController.php:55
 * @route '/admin/plans/{plan}'
 */
    const updatePlanForm = (args: { plan: number | { id: number } } | [plan: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updatePlan.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstanceAdminController::updatePlan
 * @see app/Http/Controllers/InstanceAdminController.php:55
 * @route '/admin/plans/{plan}'
 */
        updatePlanForm.patch = (args: { plan: number | { id: number } } | [plan: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updatePlan.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updatePlan.form = updatePlanForm
const InstanceAdminController = { show, updateGithub, updateGitlab, updateLipila, updateAiDefault, updatePlan }

export default InstanceAdminController